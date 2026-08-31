"""
Spectator Broadcaster and Live Stream Relay Service for Battle Arena
"""
import json
import time
from typing import Dict, List, Any

class SpectatorBroadcaster:
    def __init__(self, room_id: str):
        self.room_id = room_id
        self.spectator_count = 0
        self.stream_buffer: List[Dict[str, Any]] = []

    def broadcast_frame_packet(self, frame_id: int, p1_state: Dict[str, Any], p2_state: Dict[str, Any]) -> Dict[str, Any]:
        packet = {
            "room_id": self.room_id,
            "frame": frame_id,
            "p1": p1_state,
            "p2": p2_state,
            "timestamp": int(time.time() * 1000)
        }
        self.stream_buffer.append(packet)
        if len(self.stream_buffer) > 3600:
            self.stream_buffer.pop(0)
        return packet

    def get_live_spectator_stats(self) -> Dict[str, Any]:
        return {
            "room_id": self.room_id,
            "spectators": self.spectator_count,
            "buffer_depth": len(self.stream_buffer)
        }
