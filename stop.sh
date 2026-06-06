#!/bin/bash
# ComfyUI Stop Script

PID_FILE=/home/jens/ComfyUI/comfyui.pid

if [ -f "$PID_FILE" ]; then
    PID=$(cat "$PID_FILE")
    if kill -0 "$PID" 2>/dev/null; then
        kill "$PID"
        echo "✅ ComfyUI stoppet (PID: $PID)"
        rm "$PID_FILE"
    else
        echo "⚠️ ComfyUI kører ikke (PID findes ikke)"
        rm "$PID_FILE"
    fi
else
    # Find evt. kørende processer
    PIDS=$(pgrep -f "ComfyUI.*main.py" || true)
    if [ -n "$PIDS" ]; then
        echo "🔍 Finder ComfyUI processer: $PIDS"
        kill $PIDS
        echo "✅ ComfyUI stoppet"
    else
        echo "ℹ️ Ingen kørende ComfyUI fundet"
    fi
fi
