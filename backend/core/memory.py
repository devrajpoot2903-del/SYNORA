import re
from typing import List, Dict, Any, Optional
from backend.database.sqlite import get_session_history, search_chat_memory

class ConversationMemory:
    def __init__(self, max_context_turns: int = 4, max_context_chars: int = 6000):
        self.max_context_turns = max_context_turns
        self.max_context_chars = max_context_chars

        # Follow-up cue patterns
        self.follow_up_cues = [
            r"^(now|also|next|then)\b",
            r"\b(add|change|modify|replace|update|remove|convert|fix|refactor)\b",
            r"\b(it|that|this|the above|previous|earlier)\b",
            r"\b(make it|can you|how about|what about)\b",
            r"\b(gui|interface|frontend|test|dockerfile)\b"
        ]

    def is_follow_up(self, prompt: str, session_id: Optional[str]) -> bool:
        """Determines if a prompt refers back to previous turns in a conversation."""
        if not session_id:
            return False

        history = get_session_history(session_id, limit=2)
        if not history:
            return False

        prompt_lower = prompt.lower().strip()

        # Short prompts or prompts matching follow-up patterns
        if len(prompt.split()) <= 8:
            return True

        for cue in self.follow_up_cues:
            if re.search(cue, prompt_lower):
                return True

        return False

    def get_conversation_context(self, session_id: Optional[str], query: Optional[str] = None) -> Optional[str]:
        """
        Retrieves recent turns from the current session AND keyword-matched memories from
        previous chat sessions so any model can continue with prior knowledge.
        """
        context_lines: List[str] = []
        total_chars = 0

        if session_id:
            turns = get_session_history(session_id, limit=self.max_context_turns)
            if turns:
                context_lines.append("### Prior Conversation Context:")
                for turn in turns:
                    prompt_snip = turn["user_prompt"].strip()
                    resp_snip = turn["final_response"].strip()
                    if len(resp_snip) > 800:
                        resp_snip = resp_snip[:800] + "... [truncated]"

                    turn_str = f"User Turn {turn['turn_index']}: {prompt_snip}\nSYNORA Response: {resp_snip}\n"
                    if total_chars + len(turn_str) > self.max_context_chars:
                        break
                    context_lines.append(turn_str)
                    total_chars += len(turn_str)

        if query:
            recalled = search_chat_memory(query, exclude_session_id=session_id, limit=4)
            if recalled:
                context_lines.append("### Recalled Memory from Previous Chats:")
                for mem in recalled:
                    p_snip = (mem.get("user_prompt") or "").strip()
                    r_snip = (mem.get("final_response") or "").strip()
                    if len(r_snip) > 500:
                        r_snip = r_snip[:500] + "... [truncated]"
                    mem_str = f"Previous Chat ({mem.get('timestamp', '')}):\nUser: {p_snip}\nAssistant: {r_snip}\n"
                    if total_chars + len(mem_str) > self.max_context_chars:
                        break
                    context_lines.append(mem_str)
                    total_chars += len(mem_str)

        return "\n".join(context_lines) if context_lines else None

memory = ConversationMemory()
