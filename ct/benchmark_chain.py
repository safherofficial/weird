"""Optional live corroboration of the archived BTC consolidation, independent of discovery."""
import datetime as dt
import json
import urllib.request

ADDRESS="bc1pgxwl0mj9y3k7znz7zaax9yystymk473g72mqnn66ss6klky6z3kqe5fczj"
for base in ["https://blockstream.info/api","https://mempool.space/api"]:
    try:
        suffix=""
        confirmed={}
        for page in range(8):
            with urllib.request.urlopen(f"{base}/address/{ADDRESS}/txs/chain"+suffix,timeout=8) as response:
                rows=json.load(response)
            for tx in rows:
                date=dt.datetime.fromtimestamp(tx["status"]["block_time"],dt.timezone.utc).date()
                if date==dt.date(2026,11,25):
                    amount=sum(v["value"] for v in tx["vout"] if v.get("scriptpubkey_address")==ADDRESS)
                    if amount:confirmed[tx["txid"]]=amount
            if len(rows)<25 or date<dt.date(2026,11,25):break
            suffix="/"+rows[-1]["txid"]
        if confirmed:
            print("Confirmed November 25 BTC outputs, satoshis:",json.dumps(confirmed))
            break
    except (OSError,ValueError,KeyError) as err:
        print(base,type(err).__name__)
else:
    print("No independent BTC confirmation obtained from public endpoints.")
