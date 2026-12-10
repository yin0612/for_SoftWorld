import unittest
from urllib.parse import parse_qs, urlsplit
import update_fintech_aggregated as aggregation


class GamingV2Tests(unittest.TestCase):
    def test_new_queries_are_opted_in_and_keep_old_default_topics(self):
        defaults = [topic for topic, _, _ in aggregation.source_queries({})]
        self.assertIn('game_approval', defaults)
        self.assertNotIn('game_store_policy', defaults)
        opted = [topic for topic, _, _ in aggregation.source_queries({'query_topics': ['game_store_policy']})]
        self.assertEqual(opted, ['game_store_policy'])

    def test_precise_title_rules_support_policy_games_and_reject_indexes(self):
        rules = aggregation.load_huike_rules()
        for title, expected in [('Apple宣布台灣App Store抽成調降', 'industry-game-store-policy'),
                                ('Steam 更新退款政策', 'industry-game-store-policy'),
                                ('Google Play 新增上架審核規範', 'industry-game-store-policy'),
                                ('원스토어 게임 수수료 인하', 'industry-game-store-policy'),
                                ('JustPlay 更新獎勵規則', 'industry-game-store-policy'),
                                ('FunOne 調整服務費', 'industry-game-store-policy'),
                                ('全新MMORPG手遊開放事前預約', 'industry-game-release'),
                                ('YouTube遊戲角落Playables登場', 'industry-game-instant')]:
            self.assertIn(expected, [rule['id'] for rule, _ in aggregation.classify_huike_title(title, rules)])
        self.assertEqual(aggregation.classify_huike_title('討論牆 | YouTube遊戲角落Playables登場', rules), [])

    def test_platform_query_contains_six_platforms_and_a_policy_group(self):
        url = aggregation.google_feed_url('gnn.gamer.com.tw', '2026-11-10', '2026-12-10', aggregation.QUERY_GAME_POLICY_TERMS)
        query = parse_qs(urlsplit(url).query)['q'][0]
        for platform in ('Steam', 'App Store', 'Google Play', 'ONE store', 'JustPlay', 'FunOne'):
            self.assertIn(f'"{platform}"', query)
        self.assertIn(') (政策 OR 新規', query)


if __name__ == '__main__':
    unittest.main()
