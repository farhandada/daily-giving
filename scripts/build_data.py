#!/usr/bin/env python3
"""Build data/charities.json from the IRS's own records.

For every charity in data/charity-list.csv this script:
  1. finds its most recent e-filed Form 990 in the IRS yearly indexes,
  2. reads that one return straight out of the IRS zip (byte-range requests,
     so we never download the 200 MB zips),
  3. pulls the figures the app shows, all from that single return,
  4. checks the charity is in IRS Pub 78 and not on the revocation list,
  5. refuses to write the output if any check fails.

Nothing here estimates or fills in a number. A figure the return does not
contain is stored as null and shown in the app as "Not available".

Run from the repo root:  python3 scripts/build_data.py
Uses only the Python standard library.
"""

import csv
import io
import json
import sys
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache"
LIST_FILE = ROOT / "data" / "charity-list.csv"
OUT_FILE = ROOT / "data" / "charities.json"
LINKS_FILE = ROOT / "data" / "charity-links.json"  # checked by hand on each charity's own site

IRS_XML = "https://apps.irs.gov/pub/epostcard/990/xml"
INDEX_YEARS = [2024, 2025, 2026]  # year the return was submitted to the IRS
NS = "{http://www.irs.gov/efile}"
UA = {"User-Agent": "daily-giving-data-build"}


# ---------- downloads ----------

def fetch(url: str, dest: Path) -> Path:
    if not dest.exists():
        print(f"  downloading {url}")
        req = urllib.request.Request(url, headers=UA)
        with urllib.request.urlopen(req) as r, open(dest, "wb") as f:
            while chunk := r.read(1 << 20):
                f.write(chunk)
    return dest


class RemoteFile(io.RawIOBase):
    """A file on a web server, read with HTTP range requests."""

    def __init__(self, url: str):
        self.url, self.pos = url, 0
        head = urllib.request.Request(url, method="HEAD", headers=UA)
        self.size = int(urllib.request.urlopen(head).headers["Content-Length"])

    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos

    def seek(self, offset, whence=0):
        base = {0: 0, 1: self.pos, 2: self.size}[whence]
        self.pos = base + offset
        return self.pos

    def readinto(self, buf):
        if self.pos >= self.size:
            return 0
        end = min(self.pos + len(buf), self.size) - 1
        req = urllib.request.Request(
            self.url, headers={**UA, "Range": f"bytes={self.pos}-{end}"})
        data = urllib.request.urlopen(req).read()
        buf[: len(data)] = data
        self.pos += len(data)
        return len(data)


def get_return_xml(object_id: str, batch_id: str, sub_year: str) -> Path:
    dest = CACHE / "xml" / f"{object_id}.xml"
    if dest.exists():
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    member = f"{object_id}_public.xml"
    # The IRS sometimes splits a batch across zips (05A and 05B) while the
    # index only names the first one, so try the sibling zips too.
    for suffix in "ABCD":
        name = batch_id[:-1] + suffix
        try:
            z = _open_zip(f"{IRS_XML}/{sub_year}/{name}.zip")
        except Exception:
            break  # no more sibling zips
        if member in z.namelist():
            print(f"  reading {object_id} from {name}.zip")
            info = z.getinfo(member)
            if info.compress_type == DEFLATE64:
                dest.write_bytes(_read_deflate64(f"{IRS_XML}/{sub_year}/{name}.zip", info))
            else:
                dest.write_bytes(z.read(member))
            return dest
    raise FileNotFoundError(f"{member} not found in {batch_id} or its siblings")


DEFLATE64 = 9


def _read_deflate64(url: str, info: zipfile.ZipInfo) -> bytes:
    """Some IRS zips use Deflate64, which Python cannot decompress. Fetch just
    this file's compressed bytes, wrap them in a one-file zip, and let the
    macOS/Linux `unzip` tool (which supports Deflate64) extract it."""
    import struct
    import subprocess

    def get(start: int, end: int) -> bytes:
        req = urllib.request.Request(url, headers={**UA, "Range": f"bytes={start}-{end}"})
        return urllib.request.urlopen(req).read()

    local = get(info.header_offset, info.header_offset + 29)
    name_len, extra_len = struct.unpack("<HH", local[26:30])
    data_start = info.header_offset + 30 + name_len + extra_len
    data = get(data_start, data_start + info.compress_size - 1)

    y, mo, d, h, mi, s = info.date_time
    dos_time, dos_date = (h << 11) | (mi << 5) | (s // 2), ((y - 1980) << 9) | (mo << 5) | d
    name = info.filename.encode()
    lh = struct.pack("<4s5H3L2H", b"PK\x03\x04", 21, 0, DEFLATE64, dos_time, dos_date,
                     info.CRC, info.compress_size, info.file_size, len(name), 0) + name
    cd = struct.pack("<4s4B4H3L5H2L", b"PK\x01\x02", 21, 3, 21, 0, 0, DEFLATE64, dos_time,
                     dos_date, info.CRC, info.compress_size, info.file_size, len(name),
                     0, 0, 0, 0, 0, 0) + name
    eocd = struct.pack("<4s4H2LH", b"PK\x05\x06", 0, 0, 1, 1, len(cd), len(lh) + len(data), 0)

    tmp = CACHE / "deflate64.zip"
    tmp.write_bytes(lh + data + cd + eocd)
    out = subprocess.run(["unzip", "-p", str(tmp)], capture_output=True, check=True).stdout
    tmp.unlink()
    if len(out) != info.file_size:
        raise ValueError(f"{info.filename}: extracted size does not match the zip")
    return out


_zips: dict[str, zipfile.ZipFile] = {}


def _open_zip(url: str) -> zipfile.ZipFile:
    if url not in _zips:
        _zips[url] = zipfile.ZipFile(io.BufferedReader(RemoteFile(url), buffer_size=1 << 20))
    return _zips[url]


# ---------- IRS lists ----------

def load_index_rows(eins: set[str]) -> dict[str, list[dict]]:
    """All Form 990 returns in the IRS indexes for the EINs we care about."""
    found: dict[str, list[dict]] = {e: [] for e in eins}
    for year in INDEX_YEARS:
        path = fetch(f"{IRS_XML}/{year}/index_{year}.csv", CACHE / f"index_{year}.csv")
        with open(path, newline="", encoding="utf-8", errors="replace") as f:
            for row in csv.DictReader(f):
                ein = row["EIN"].zfill(9)
                if ein in found and row["RETURN_TYPE"] == "990":
                    found[ein].append({**row, "INDEX_YEAR": str(year)})
    return found


def load_ein_set(zip_url: str, name: str) -> set[str]:
    path = fetch(zip_url, CACHE / name)
    eins = set()
    with zipfile.ZipFile(path) as z:
        with z.open(z.namelist()[0]) as f:
            for line in io.TextIOWrapper(f, encoding="utf-8", errors="replace"):
                ein = line.split("|", 1)[0].strip()
                if ein.isdigit():
                    eins.add(ein.zfill(9))
    return eins


# ---------- reading one return ----------

def text(root, path: str):
    el = root.find("/".join(NS + p for p in path.split("/")))
    return None if el is None or el.text is None else el.text.strip()


def amount(root, path: str):
    t = text(root, path)
    return None if t is None else int(t)


def flag(root, path: str):
    """A yes/no box on the return: True, False, or None when not answered."""
    t = text(root, path)
    if t is None:
        return None
    return t.lower() in ("1", "true", "x")


def read_return(xml_path: Path) -> dict:
    root = ET.parse(xml_path).getroot()
    f = "ReturnData/IRS990/"
    return {
        "filingName": text(root, "ReturnHeader/Filer/BusinessName/BusinessNameLine1Txt"),
        "fiscalYearStart": text(root, "ReturnHeader/TaxPeriodBeginDt"),
        "fiscalYearEnd": text(root, "ReturnHeader/TaxPeriodEndDt"),
        "amended": text(root, f + "AmendedReturnInd") == "X",
        "website": text(root, f + "WebsiteAddressTxt"),
        "mission": text(root, f + "MissionDesc") or text(root, f + "ActivityOrMissionDesc"),
        "expenses": {
            "total": amount(root, f + "TotalFunctionalExpensesGrp/TotalAmt"),
            "programs": amount(root, f + "TotalFunctionalExpensesGrp/ProgramServicesAmt"),
            "management": amount(root, f + "TotalFunctionalExpensesGrp/ManagementAndGeneralAmt"),
            "fundraising": amount(root, f + "TotalFunctionalExpensesGrp/FundraisingAmt"),
        },
        "totalExpensesSummary": amount(root, f + "CYTotalExpensesAmt"),
        "revenue": amount(root, f + "CYTotalRevenueAmt"),
        "contributions": amount(root, f + "CYContributionsGrantsAmt"),
        "assetsEndOfYear": amount(root, f + "TotalAssetsEOYAmt"),
        "liabilitiesEndOfYear": amount(root, f + "TotalLiabilitiesEOYAmt"),
        "netAssetsEndOfYear": amount(root, f + "NetAssetsOrFundBalancesEOYAmt"),
        "noncashContributions": amount(root, f + "NoncashContributionsAmt"),
        "governmentGrants": amount(root, f + "GovernmentGrantsAmt"),
        # Part VI (governance) and Part XII (audit), as answered on the return
        "governance": {
            "votingBoardMembers": amount(root, f + "VotingMembersGoverningBodyCnt"),
            "independentBoardMembers": amount(root, f + "VotingMembersIndependentCnt"),
            "conflictOfInterestPolicy": flag(root, f + "ConflictOfInterestPolicyInd"),
            "whistleblowerPolicy": flag(root, f + "WhistleblowerPolicyInd"),
            "documentRetentionPolicy": flag(root, f + "DocumentRetentionPolicyInd"),
            "boardMinutesKept": flag(root, f + "MinutesOfGoverningBodyInd"),
            "ceoPayReviewed": flag(root, f + "CompensationProcessCEOInd"),
            "auditedFinancials": flag(root, f + "FSAuditedInd"),
            "form990SharedWithBoard": flag(root, f + "Form990ProvidedToGvrnBodyInd"),
        },
        # Part IV and VI disclosures. Shown as information, never scored.
        "disclosures": {
            "diversionOfAssets": flag(root, f + "MaterialDiversionOrMisuseInd"),
            "excessBenefitTransaction": flag(root, f + "EngagedInExcessBenefitTransInd"),
            "excessBenefitPriorYear": flag(root, f + "PYExcessBenefitTransInd"),
            "loanWithInsider": flag(root, f + "LoanOutstandingInd"),
            "familyOrBusinessTiesAmongLeaders": flag(root, f + "FamilyOrBusinessRlnInd"),
            "businessWithBoardMember": flag(root, f + "BusinessRlnWithOrgMemInd"),
            "businessWithLeaderFamily": flag(root, f + "BusinessRlnWithFamMemInd"),
            "businessWithLeaderOwnedEntity": flag(root, f + "BusinessRlnWith35CtrlEntInd"),
            "usesProfessionalFundraisers": flag(root, f + "ProfessionalFundraisingInd"),
            "posts990OnOwnWebsite": flag(root, f + "OwnWebsiteInd"),
        },
        "employees": amount(root, f + "TotalEmployeeCnt"),
        "volunteers": amount(root, f + "TotalVolunteersCnt"),
        "where": read_regions(root),
    }


# Schedule F region names vary by filer ("SOUTH ASIA - AFGHANISTAN, ...",
# "MIDDLE EAST & NORTH AFRICA"). Map each to one of the app's regions.
# Order matters: "MIDDLE EAST AND NORTH AFRICA" is the Middle East, not Africa.
# Some filers list countries instead of regions, so common ones are here too.
REGION_RULES = [
    ("middle-east", ("MIDDLE EAST", "GAZA", "PALESTIN", "WEST BANK", "SYRIA", "LEBANON", "YEMEN",
                     "JORDAN", "IRAQ", "TURKEY")),
    ("africa", ("SUB-SAHARA", "AFRICA", "SOMALIA", "KENYA", "SUDAN", "ETHIOPIA", "NIGER", "MALI", "CHAD")),
    ("asia", ("SOUTH ASIA", "EAST ASIA", "ASIA", "PAKISTAN", "BANGLADESH", "ROHINGYA", "INDIA",
              "AFGHANISTAN", "INDONESIA", "MYANMAR", "BURMA", "PHILIPPINES")),
    ("latin-america", ("SOUTH AMERICA", "CENTRAL AMERICA", "CARIBBEAN", "HAITI")),
    ("europe", ("EUROPE", "RUSSIA", "BOSNIA", "ALBANIA", "KOSOVO", "UKRAINE")),
    ("canada-mexico", ("NORTH AMERICA",)),
]


def region_key(raw: str):
    t = raw.upper().replace("&AMP;", "&")
    for key, needles in REGION_RULES:
        if any(n in t for n in needles):
            return key
    return None


def read_regions(root) -> dict:
    """Where the charity says it works, from Schedule F and Part IV line 14b."""
    sched = root.find(f"{NS}ReturnData/{NS}IRS990ScheduleF")
    raw = []
    if sched is not None:
        for el in sched.iter(NS + "RegionTxt"):
            if el.text and el.text.strip() and el.text.strip() not in raw:
                raw.append(el.text.strip())
    keys = []
    for r in raw:
        k = region_key(r)
        if k and k not in keys:
            keys.append(k)
    foreign = flag(root, "ReturnData/IRS990/ForeignActivitiesInd")
    return {
        "scheduleF": sched is not None,
        "regionsAsFiled": raw,
        "regions": keys,
        "unmatched": [r for r in raw if region_key(r) is None],
        # Part IV line 14b: over $10,000 of activity outside the US
        "activityOutsideUS": True if sched is not None else foreign,
    }


def check(rec: dict) -> list[str]:
    """Problems that must block the build."""
    problems = []
    e = rec["expenses"]
    if None in (e["total"], e["programs"], e["management"], e["fundraising"]):
        problems.append("Part IX line 25 is incomplete")
    elif e["programs"] + e["management"] + e["fundraising"] != e["total"]:
        problems.append("programs + management + fundraising does not equal total")
    if e["total"] is not None and rec["totalExpensesSummary"] not in (None, e["total"]):
        problems.append("Part IX total does not match Part I total expenses")
    d = rec["disclosures"]
    if d["diversionOfAssets"] or d["excessBenefitTransaction"] or d["excessBenefitPriorYear"]:
        problems.append("return reports diversion of assets or an excess benefit transaction; "
                        "read the return before including this charity")
    if not rec["fiscalYearEnd"] or not rec["fiscalYearStart"]:
        problems.append("no fiscal year dates")
    else:
        days = (date.fromisoformat(rec["fiscalYearEnd"]) - date.fromisoformat(rec["fiscalYearStart"])).days
        if not 350 <= days <= 371:
            problems.append(f"return covers {days} days, not a full year")
    return problems


# ---------- main ----------

def main() -> int:
    CACHE.mkdir(exist_ok=True)
    with open(LIST_FILE, newline="", encoding="utf-8") as f:
        wanted = [r for r in csv.DictReader(f) if r["ein"].strip()]
    eins = {r["ein"].replace("-", "").zfill(9) for r in wanted}
    links = json.loads(LINKS_FILE.read_text())

    print("Loading IRS indexes and status lists")
    index = load_index_rows(eins)
    pub78 = load_ein_set("https://apps.irs.gov/pub/epostcard/data-download-pub78.zip", "pub78.zip")
    revoked = load_ein_set("https://apps.irs.gov/pub/epostcard/data-download-revocation.zip", "revocation.zip")

    out, left_out, failures = [], [], []
    for row in wanted:
        ein = row["ein"].replace("-", "").zfill(9)
        label = f"{row['name']} ({ein})"
        returns = index[ein]
        if not returns:
            left_out.append(f"{label}: no e-filed Form 990 in the IRS indexes")
            continue
        # Latest fiscal year; for the same year, the latest submission (an
        # amended return replaces the original).
        latest = max(returns, key=lambda r: (r["TAX_PERIOD"], r["OBJECT_ID"]))
        xml_path = get_return_xml(latest["OBJECT_ID"], latest["XML_BATCH_ID"], latest["INDEX_YEAR"])
        rec = read_return(xml_path)

        problems = check(rec)
        if ein not in pub78:
            problems.append("not in IRS Pub 78")
        if ein in revoked:
            problems.append("on the IRS auto-revocation list")
        if problems:
            failures.append(f"{label}: " + "; ".join(problems))
            continue

        out.append({
            "id": row["id"],
            "name": row["name"],
            "ein": f"{ein[:2]}-{ein[2:]}",
            "causes": [c.strip() for c in row["causes"].split(";") if c.strip()],
            # From the charity's own website, not the filing (see charity-links.json)
            "website": links.get(row["id"], {}).get("officialDomain"),
            "donateUrl": links.get(row["id"], {}).get("donateUrl"),
            "zakat": links.get(row["id"], {}).get("zakat", {"status": "unknown"}),
            "linksNeedCheck": links.get(row["id"], {}).get("needsCheck"),
            "launchgoodUrl": row.get("launchgood_url") or None,
            "irsStatus": {"inPub78": True, "revoked": False},
            "filing": {
                "objectId": latest["OBJECT_ID"],
                "formType": "990",
                "submittedYear": int(latest["INDEX_YEAR"]),
                "sourceUrl": f"https://projects.propublica.org/nonprofits/organizations/{ein}",
                **{k: v for k, v in rec.items() if k != "totalExpensesSummary"},
            },
        })
        print(f"  ok  {label}  FY end {rec['fiscalYearEnd']}")

    if left_out:
        print("\nLeft out (no full e-filed 990):")
        for line in left_out:
            print("  " + line)
    if failures:
        print("\nBUILD FAILED. Fix these before shipping:")
        for line in failures:
            print("  " + line)
        return 1

    OUT_FILE.write_text(json.dumps({
        "builtOn": date.today().isoformat(),
        "sources": [
            "IRS Form 990 e-file XML (apps.irs.gov/pub/epostcard/990/xml)",
            "IRS Publication 78 and auto-revocation list",
        ],
        "charities": out,
    }, indent=2) + "\n")
    print(f"\nWrote {len(out)} charities to {OUT_FILE.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
