#!/bin/zsh
# 用法：run_one.sh <astra|opus|neon> <空目录> <PROMPT.txt>
# 同一句提示词，每个模型在一个干净的空目录里各跑一次，推理强度统一 high。
m=$1; d=$2; PROMPT="$(cat $3)"
cd $d; start=$(date +%s)
case $m in
  astra) codex exec -m gpt-6.2-astra -c model_reasoning_effort=high --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox "$PROMPT" < /dev/null > run.log 2>&1 ;;
  opus)  claude -p --model claude-opus-5-5 --effort high --dangerously-skip-permissions "$PROMPT" > run.log 2>&1 ;;
  neon)  agy --model gemini-4-neon-high --dangerously-skip-permissions -p "$PROMPT" > run.log 2>&1 ;;
esac
echo "$m exit=$? seconds=$(( $(date +%s)-start )) size=$(wc -c < index.html 2>/dev/null)"
