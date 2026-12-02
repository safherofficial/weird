"""Corroboration only: explicitly sourced Solana token addresses, never ticker matching."""
import math
import re
from urllib.parse import urlsplit

TOKEN_LINK = re.compile(r'https://(?:www\.)?solscan\.io/token/([1-9A-HJ-NP-Za-km-z]{32,44})(?=[/?#\s"\'<>]|$)')
ADDRESS = re.compile(r"[1-9A-HJ-NP-Za-km-z]{32,44}\Z")

def token_refs(text):
    return sorted(set(TOKEN_LINK.findall(text)))[:12]

def number(value, nonnegative=False, integer=False):
    if isinstance(value,bool) or not isinstance(value,(int,float,str)) or (isinstance(value,str) and not value.strip()):
        return None
    try:
        n=float(value)
    except (ValueError,TypeError,OverflowError):
        return None
    if not math.isfinite(n) or (nonnegative and n<0) or (integer and not n.is_integer()):
        return None
    return int(n) if integer else n

def mapping(value):
    return value if isinstance(value,dict) else {}

def snapshot(address, rows, observed_at):
    if not isinstance(address,str) or not ADDRESS.fullmatch(address) or not isinstance(rows,list):
        return None
    candidates=[]
    for row in rows:
        if not isinstance(row,dict) or row.get("chainId")!="solana":
            continue
        base=mapping(row.get("baseToken"))
        if base.get("address")!=address:
            continue
        pair=row.get("pairAddress")
        if not isinstance(pair,str) or not ADDRESS.fullmatch(pair):
            continue
        liquidity=number(mapping(row.get("liquidity")).get("usd"),True)
        volume=number(mapping(row.get("volume")).get("h24"),True)
        tx=mapping(mapping(row.get("txns")).get("h24"))
        buys=number(tx.get("buys"),True,True)
        sells=number(tx.get("sells"),True,True)
        changes=mapping(row.get("priceChange"))
        candidates.append(dict(chain="solana",token=address,pair=pair,source="https://dexscreener.com/solana/"+pair,observed_at=observed_at,liquidity_usd=liquidity,volume_24h_usd=volume,price_usd=number(row.get("priceUsd"),True),buys_24h=buys,sells_24h=sells,total_transactions_24h=buys+sells if buys is not None and sells is not None else None,price_change_1h_pct=number(changes.get("h1")),price_change_24h_pct=number(changes.get("h24")),scope="Provider snapshot only; not transaction history, wallet attribution, intent or proof of a rug pull."))
    if not candidates:
        return None
    return max(candidates,key=lambda r:(r["liquidity_usd"] if r["liquidity_usd"] is not None else -1,r["volume_24h_usd"] if r["volume_24h_usd"] is not None else -1))

def enrich(reports, fetch, now):
    addresses=sorted({a for r in reports for a in r.get("token_refs",[]) if isinstance(a,str) and ADDRESS.fullmatch(a)})[:3]
    evidence=[]
    for address in addresses:
        url="https://api.dexscreener.com/tokens/v1/solana/"+address
        record=snapshot(address,fetch(url,3500),now)
        if record:
            record["provider_endpoint"]=url
            record["linked_reports"]=[r["url"] for r in reports if address in r.get("token_refs",[])]
            evidence.append(record)
    return evidence
