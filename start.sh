#!/bin/bash

# PrepZenAI Startup Script
echo "🚀 Starting PrepZenAI..."

# Function to check if a port is in use
check_port() {
    lsof -ti:$1 >/dev/null 2>&1
}

# Function to kill process on port
kill_port() {
    if check_port $1; then
        echo "🔧 Killing existing process on port $1..."
        lsof -ti:$1 | xargs kill -9 2>/dev/null || true
        sleep 1
    fi
}

# Clean up any existing processes
echo "🧹 Cleaning up existing processes..."
kill_port 4000  # Backend
kill_port 5173  # Frontend (Vite default)

# Start backend
echo "🖥️  Starting backend on port 4000..."
cd backend
npm start > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Wait for backend to start
echo "⏳ Waiting for backend to start..."
for i in {1..30}; do
    if curl -s http://localhost:4000 >/dev/null 2>&1; then
        echo "✅ Backend is running on http://localhost:4000"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then
        echo "❌ Backend failed to start within 30 seconds"
        echo "📄 Backend logs:"
        tail -20 backend.log
        exit 1
    fi
done

# Start frontend
echo "🎨 Starting frontend..."
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Wait for frontend to start
echo "⏳ Waiting for frontend to start..."
for i in {1..30}; do
    if curl -s http://localhost:5173 >/dev/null 2>&1; then
        echo "✅ Frontend is running on http://localhost:5173"
        break
    fi
    sleep 1
    if [ $i -eq 30 ]; then
        echo "❌ Frontend failed to start within 30 seconds"
        echo "📄 Frontend logs:"
        tail -20 frontend.log
        kill $BACKEND_PID 2>/dev/null || true
        exit 1
    fi
done

echo ""
echo "🎉 PrepZenAI is now running!"
echo "📱 Frontend: http://localhost:5173"
echo "🖥️  Backend:  http://localhost:4000"
echo ""
echo "💡 To stop the services, press Ctrl+C or run:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "📄 Logs are being written to:"
echo "   Backend:  backend.log"
echo "   Frontend: frontend.log"
echo ""

# Function to handle cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down services..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    echo "✅ Services stopped"
    exit 0
}

# Trap Ctrl+C and call cleanup
trap cleanup INT TERM

# Keep script running and show real-time logs
echo "📋 Showing real-time logs (Ctrl+C to stop):"
echo "----------------------------------------"

# Follow logs from both services
tail -f backend.log frontend.log &
TAIL_PID=$!

# Wait for any process to exit
wait $BACKEND_PID $FRONTEND_PID $TAIL_PID

# Cleanup if we reach here
cleanup
