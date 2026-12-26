"""Offline cryptographic asset triage. Does not scan systems or implement cryptography."""
import argparse
import csv
import json
import sys

FIELDS={"asset","algorithm","purpose","owner","retention_years","vendor_readiness"}
CLASSICAL={"RSA","ECDSA","ECDH","DH","DSA","X25519","X448","ED25519","ED448"}
STANDARDIZED={"ML-KEM","ML-DSA","SLH-DSA"}
def triage(rows):
    findings=[];seen=set()
    for row in rows:
        if not FIELDS <= set(row): raise ValueError("required columns: "+", ".join(sorted(FIELDS)))
        asset=row["asset"].strip()
        if not asset or asset in seen:raise ValueError("assets must have unique nonempty names")
        seen.add(asset)
        alg=row["algorithm"].strip().upper()
        years=float(row["retention_years"])
        if not 0<=years<=100:raise ValueError("retention_years must be between 0 and 100")
        readiness=row["vendor_readiness"].strip().lower()
        if readiness not in {"supported","unsupported","unknown"}:raise ValueError("invalid vendor readiness")
        if not row["owner"].strip() or not row["purpose"].strip() or not alg or alg=="UNKNOWN":
            priority="discover";reason="Missing algorithm, owner or purpose; collect evidence."
        elif alg in CLASSICAL:
            priority="high" if years>=5 or row["purpose"].lower() in {"signing","authentication","key establishment"} else "review"
            reason="Classical public-key dependency; assess protocol, data lifetime and migration options."
        elif alg in STANDARDIZED:
            priority="validate";reason="Check parameters, implementation, protocol, interoperability and migration evidence."
        else:
            priority="review";reason="Not classified by this limited list; review manually, including symmetric or hybrid designs."
        findings.append({"asset":asset,"algorithm":alg,"priority":priority,"vendor_readiness":readiness,"reason":reason})
    return {"asset_count":len(findings),"findings":findings,"note":"Illustrative triage heuristic only; no conclusion of quantum safety, compliance or audit."}

def demo():
    return [{"asset":"sandbox API","algorithm":"ECDH","purpose":"key establishment","owner":"platform","retention_years":"8","vendor_readiness":"unknown"},
            {"asset":"test signer","algorithm":"ML-DSA","purpose":"signing","owner":"release","retention_years":"1","vendor_readiness":"supported"}]

def self_test():
    result=triage(demo())
    assert [x["priority"] for x in result["findings"]]==["high","validate"]
    r=demo();r[0]["owner"]="";assert triage(r)["findings"][0]["priority"]=="discover"
    r=demo();r[0]["retention_years"]="nan"
    try:triage(r)
    except ValueError:pass
    else:raise AssertionError("non-finite retention accepted")
    print("3 checks passed (synthetic inventory)")
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("csv",nargs="?");p.add_argument("--demo",action="store_true");p.add_argument("--self-test",action="store_true");a=p.parse_args()
    if a.self_test:self_test();return 0
    if not a.csv and not a.demo:p.error("provide CSV or --demo")
    try:
        if a.demo:rows=demo()
        else:
            with open(a.csv,newline="",encoding="utf-8-sig") as f:rows=list(csv.DictReader(f))
        print(json.dumps(triage(rows),indent=2))
    except (ValueError,OSError,KeyError,TypeError,AttributeError) as e:print(f"Invalid input: {e}",file=sys.stderr);return 2
    return 0
if __name__=="__main__":sys.exit(main())
