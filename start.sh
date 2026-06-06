#!/bin/bash
# ComfyUI Start Script
# Kører ComfyUI som en rigtig baggrundsproces

cd /home/jens/ComfyUI

# Aktiver virtual environment
source venv/bin/activate

# Start ComfyUI med nohup så den overlever terminal-lukning
nohup python main.py --listen > /home/jens/ComfyUI/comfyui.log 2>&1 &

# Gem PID
echo $! > /home/jens/ComfyUI/comfyui.pid

echo "✅ ComfyUI startet!"
echo "📍 Kører på: http://127.0.0.1:8188"
echo "📄 Log: /home/jens/ComfyUI/comfyui.log"
echo "🔖 PID: $(cat /home/jens/ComfyUI/comfyui.pid)"
