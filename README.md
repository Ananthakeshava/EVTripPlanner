This project is a Smart Electric Vehicle (EV) Trip Planning System built using Next.js, MongoDB, and a Multi-Agent Architecture.

It helps users plan EV trips by:

Checking battery feasibility

Optimizing route distance using Dijkstra’s Algorithm

Suggesting charging stations along the route

Estimating energy consumption and remaining charge

The system simulates intelligent decision-making using independent agents working together.

🧠 Multi-Agent Architecture

The system consists of two active agents:


1️⃣ EV Agent

Responsible for:

Calculating available battery range

Determining whether charging is required

Ensuring safe energy margins

It considers:

Current battery percentage

Battery capacity

Vehicle efficiency

Safety buffer


2️⃣ Optimization Agent (Dijkstra-Based)

Responsible for:

Constructing a weighted graph of preset locations

Computing shortest path using Dijkstra’s Algorithm

Returning optimized route distance

Improving travel efficiency

Unlike static route reduction, this implementation performs actual pathfinding computation.

🛠️ Tech Stack

Frontend: Next.js (App Router), React, Tailwind CSS

Backend: Node.js (API Routes)

Database: MongoDB

Algorithms: Dijkstra’s Algorithm

Architecture: Modular Agent-Based Design


🔄 System Workflow

User selects:

Vehicle

Start location

Destination

Current battery percentage

Backend performs:

EV feasibility check

Shortest path calculation (Dijkstra)

Energy estimation

Charging stop planning

Frontend displays:

Trip summary

Distance & duration

Battery usage per segment

Charging recommendations

Agent decision logs


📊 Key Features

✔ Dynamic battery input
✔ Real shortest-path computation
✔ Charging station integration
✔ Modular multi-agent architecture
✔ Trip segmentation with charge levels
✔ MongoDB trip storage

🎓 Academic Significance

This project demonstrates:

Application of Graph Theory (Dijkstra’s Algorithm)

Intelligent Agent-Based Systems

Energy-aware route optimization

EV Infrastructure integration

It is suitable for coursework in:

Information Science Engineering

Computer Networks

Artificial Intelligence

Smart Mobility Systems


🚀 Future Improvements

Replace preset graph with real-world map APIs

Implement A* algorithm

Add traffic-aware routing

Real-time charger availability

Dynamic pricing optimization