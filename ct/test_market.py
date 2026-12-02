import unittest
from ct.market import token_refs,number,snapshot,enrich

TOKEN="So11111111111111111111111111111111111111112"
PAIR="11111111111111111111111111111111"
class MarketEvidenceTests(unittest.TestCase):
    def row(self,**changes):
        base=dict(chainId="solana",baseToken={"address":TOKEN},pairAddress=PAIR,liquidity={"usd":0},volume={"h24":0},txns={"h24":{"buys":0,"sells":0}},priceUsd="0.5")
        base.update(changes)
        return base
    def test_explicit_address(self):
        self.assertEqual(token_refs("https://solscan.io/token/"+TOKEN),[TOKEN])
        self.assertEqual(token_refs("https://dexscreener.com/solana/"+TOKEN),[])
    def test_missing_is_not_zero(self):
        empty=snapshot(TOKEN,[self.row(liquidity={},volume={"h24":"invalid"},txns={"h24":{"buys":10}})],0)
        self.assertIsNone(empty["liquidity_usd"]);self.assertIsNone(empty["volume_24h_usd"]);self.assertIsNone(empty["total_transactions_24h"])
        zero=snapshot(TOKEN,[self.row()],0)
        self.assertEqual(zero["liquidity_usd"],0);self.assertEqual(zero["total_transactions_24h"],0)
    def test_invalid_values(self):
        for v in (True,False,"NaN","inf"," ",[],{},None):
            self.assertIsNone(number(v))
        self.assertIsNone(number(-1,True))
        self.assertIsNone(number(0.5,True,True))
    def test_chain_and_case_sensitive_identity(self):
        self.assertIsNone(snapshot(TOKEN,[self.row(chainId="ethereum")],0))
        self.assertIsNone(snapshot(TOKEN,[self.row(baseToken={"address":TOKEN.lower()})],0))
    def test_best_liquidity(self):
        best=snapshot(TOKEN,[self.row(),self.row(liquidity={"usd":5000})],0)
        self.assertEqual(best["liquidity_usd"],5000)
    def test_only_corroborate_existing_linked_reports(self):
        calls=[]
        def fetch(url,ttl):
            calls.append(url);return [self.row()]
        self.assertEqual(enrich([{"url":"https://example.org/report"}],fetch,0),[])
        self.assertEqual(calls,[])
        result=enrich([{"url":"https://example.org/report","token_refs":[TOKEN]}],fetch,0)
        self.assertEqual(len(result),1)
        self.assertEqual(result[0]["linked_reports"],["https://example.org/report"])
        self.assertEqual(len(calls),1)
