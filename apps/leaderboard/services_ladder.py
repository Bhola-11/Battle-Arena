"""
Challenger Series ELO Ladder and Dynamic Season Pass Engine for Battle Arena
"""
from typing import Dict, List, Any
import math

class ChallengerELOLadderEngine:
    def __init__(self, division_name: str = "Grandmaster Apex"):
        self.division_name = division_name
        self.tier_brackets = ["Challenger I", "Challenger II", "Grandmaster", "Apex Legend"]

    def compute_promotion_cutoff(self, active_player_ratings: List[int]) -> int:
        if not active_player_ratings:
            return 2000
        active_player_ratings.sort(reverse=True)
        top_5_percent_idx = max(1, int(len(active_player_ratings) * 0.05))
        return active_player_ratings[top_5_percent_idx - 1]

    def calculate_bonus_streak_points(self, consecutive_wins: int, base_points: int) -> int:
        multiplier = 1.0 + min(2.0, consecutive_wins * 0.25)
        return int(base_points * multiplier)
