"use client";

import { useState } from "react";

/* TipPost.likePost, with the contract's checks in the contract's order. */
const checks = [
  "if (msg.value < 0.0001 ether) revert ZeroAmount();",
  "if (_postId > postCount) revert PostNotFound(_postId);",
  "if (post.creator == msg.sender) revert CannotLikeOwnPost();",
  "if (hasLiked[_postId][msg.sender]) revert AlreadyLiked(_postId);",
  "emit PostLiked(_postId, msg.sender, post.creator, msg.value);",
];
const errors = ["ZeroAmount()", "PostNotFound(99)", "CannotLikeOwnPost()", "AlreadyLiked(1)"];

const tries = [
  { label: "Tip Ana’s post", id: 1, tip: 1 },
  { label: "Tip your own post", id: 2, tip: 1 },
  { label: "Tip Ana nothing", id: 1, tip: 0 },
  { label: "Tip a post that isn’t there", id: 99, tip: 1 },
];

export function Contract() {
  const [liked, setLiked] = useState(false);
  const [stop, setStop] = useState(-1);
  const [runs, setRuns] = useState(0);

  function send({ id, tip }: (typeof tries)[number]) {
    const at = tip < 1 ? 0 : id > 2 ? 1 : id === 2 ? 2 : liked ? 3 : 4;
    if (at === 4) setLiked(true);
    setStop(at);
    setRuns(runs + 1);
  }

  return (
    <div data-toy className="grid gap-x-12 gap-y-6 lg:grid-cols-[17rem_1fr]">
      <div className="flex flex-wrap content-start gap-2 lg:flex-col" data-quiet>
        {tries.map((t) => (
          <button
            key={t.label}
            type="button"
            onClick={() => send(t)}
            className="cursor-pointer rounded-full border border-ink px-5 py-2.5 text-left font-medium transition-colors hover:bg-ink hover:text-paper"
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="min-w-0">
        <ol
          key={runs}
          className="rounded-md bg-[#04201b] py-4 font-mono text-[13px] leading-relaxed text-[#e5eaea] sm:text-[15px]"
        >
          {checks.map((code, i) => (
            <li
              key={code}
              className="check px-5 py-1.5 [overflow-wrap:anywhere]"
              data-result={stop < 0 || i > stop ? "idle" : i === stop && stop < 4 ? "stopped" : "passed"}
              style={{ animationDelay: `${i * 140}ms` }}
            >
              {code}
            </li>
          ))}
        </ol>
        <p className="mt-4 min-h-14 text-lg leading-snug" data-quiet role="status">
          {stop < 0 && "Pick a transaction and see which check stops it."}
          {stop === 4 && "Ana got 0.0001 ETH. Now tip her again."}
          {stop >= 0 && stop < 4 && `Reverted with ${errors[stop]}. No ETH moved.`}
        </p>
      </div>
    </div>
  );
}
