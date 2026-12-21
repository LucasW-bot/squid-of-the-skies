#!/usr/bin/env bash
set -euo pipefail

# Locate ffmpeg
if command -v ffmpeg >/dev/null 2>&1; then
  FFMPEG="$(command -v ffmpeg)"
elif [ -x /opt/homebrew/bin/ffmpeg ]; then
  FFMPEG="/opt/homebrew/bin/ffmpeg"
elif [ -x /usr/local/bin/ffmpeg ]; then
  FFMPEG="/usr/local/bin/ffmpeg"
else
  echo "ffmpeg not found — installing via Homebrew..."
  /opt/homebrew/bin/brew install ffmpeg
  FFMPEG="/opt/homebrew/bin/ffmpeg"
fi

# Match the exact recording filename (handles macOS's narrow no-break space before PM)
IN=$(ls /Users/lucas/Desktop/Screen\ Recording\ 2026-12-17\ at\ 2.37.38*.mov | head -n 1)
OUT="/Users/lucas/Desktop/squid_of_the_skies_intro.mp4"
CHECK_DIR="/Users/lucas/Desktop/squid_intro_check_frames"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

if [ ! -f "$IN" ]; then
  echo "ERROR: Source recording not found at: $IN"
  exit 1
fi

echo "Using source: $IN"
echo "Output:       $OUT"

# 13 clean gameplay segments (zero menus, Dock, desktop, or screenshot overlays)
# Format: start_time duration_seconds
CLIPS=(
  "00:00.0 3.5"   # Act I: Opening swim past giant whales & sharks
  "00:26.8 1.9"   # Act I: Clean wings swim / breach before Dock pops up at 00:29
  "04:10.5 4.8"   # Act I: Underwater volcano, bubble storm & yellow submarine
  "03:49.3 1.3"   # Act II: Clean ACT II: THE SKIES title banner (no Dock / no popup)
  "00:36.2 3.8"   # Act II: Golden wings over sky, clouds, floating island & coins
  "00:41.5 1.5"   # Act II: Rocket launch & clouds
  "00:47.0 2.0"   # Act II: Golden ring & storm sky
  "00:53.0 1.3"   # Act III: ACT III: SPACE title banner
  "00:55.5 3.0"   # Act III: Low Earth Orbit, satellite & solar wind
  "01:06.5 2.5"   # Act III: Asteroid belt & comet
  "01:19.0 2.5"   # Act III: Gas Giant Calamarus rings
  "01:27.0 2.8"   # Act III: The Squid Nebula & blue space whale
  "01:31.0 1.8"   # Finale: SQUIDONIA arrival (stops before top menu bar at 01:33)
)

# Verified clean 16:9 crop for 3600x2338 source -> 1920x1080:
#   - Removes top bar hairline (y=82)
#   - Removes floating green bubble on right (x=180..3220, well inside 3420)
#   - Ends cleanly above the bottom 'Found' popup box (y=82..1792)
VF_BASE="crop=3040:1710:180:82,scale=1920:1080:flags=lanczos,fps=30,format=yuv420p,setsar=1"
HOLD_SEC="2.4"
XF="0.35"

for i in "${!CLIPS[@]}"; do
  read -r START DUR <<< "${CLIPS[$i]}"
  EXTRA=""
  if [ "$i" -eq "$(( ${#CLIPS[@]} - 1 ))" ]; then
    EXTRA=",tpad=stop_mode=clone:stop_duration=${HOLD_SEC}"
  fi
  echo "Trimming segment $((i+1))/${#CLIPS[@]}: ${START} (${DUR}s)"
  "$FFMPEG" -hide_banner -loglevel error -y \
    -ss "$START" -t "$DUR" -i "$IN" \
    -an -vf "${VF_BASE}${EXTRA}" \
    -c:v libx264 -preset fast -crf 18 "$TMP/c_${i}.mp4"
done

# Chain 0.35s crossfades, 0.4s fade-in, and 0.8s fade-out on Squidonia
INPUTS=()
FILTER=""
OFFSET=0
for i in "${!CLIPS[@]}"; do
  INPUTS+=(-i "$TMP/c_${i}.mp4")
done

PREV="0:v"
for i in "${!CLIPS[@]}"; do
  read -r _ DUR <<< "${CLIPS[$i]}"
  if [ "$i" -eq "$(( ${#CLIPS[@]} - 1 ))" ]; then
    DUR=$(awk "BEGIN {printf \"%.3f\", $DUR + $HOLD_SEC}")
  fi
  if [ "$i" -eq 0 ]; then
    OFFSET=$(awk "BEGIN {printf \"%.3f\", $DUR - $XF}")
    continue
  fi
  OUTLBL="v${i}"
  FILTER+="[${PREV}][${i}:v]xfade=transition=fade:duration=${XF}:offset=${OFFSET}[${OUTLBL}];"
  PREV="$OUTLBL"
  OFFSET=$(awk "BEGIN {printf \"%.3f\", $OFFSET + $DUR - $XF}")
done

TOTAL=$(awk "BEGIN {printf \"%.3f\", $OFFSET + $XF}")
FADEOUT=$(awk "BEGIN {printf \"%.3f\", $TOTAL - 0.8}")
FILTER+="[${PREV}]fade=t=in:st=0:d=0.4,fade=t=out:st=${FADEOUT}:d=0.8[outv]"

echo "Rendering final MP4 (~${TOTAL}s)..."
"$FFMPEG" -hide_banner -loglevel error -y \
  "${INPUTS[@]}" \
  -filter_complex "$FILTER" -map "[outv]" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -preset medium -movflags +faststart \
  "$OUT"

# Extract verification frames across all acts
rm -rf "$CHECK_DIR"
mkdir -p "$CHECK_DIR"
for ts in 1.0 4.3 7.5 10.0 12.5 15.8 17.5 19.8 22.8 25.0 27.6 29.8; do
  "$FFMPEG" -hide_banner -loglevel error -y -ss "$ts" -i "$OUT" -frames:v 1 "$CHECK_DIR/frame_${ts}s.jpg" || true
done

echo "Done! Saved to: $OUT"
