from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
from model import CongestionModel
import uvicorn

app = FastAPI(
    title="SmartMove ML Service",
    description="Machine Learning service for traffic congestion prediction",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize model
congestion_model = CongestionModel()

# Pydantic models for request/response validation
class Vehicle(BaseModel):
    vehicle_id: str
    lat: float
    lon: float
    speed: Optional[float] = 40.0
    timestamp: Optional[int] = None

class PredictionRequest(BaseModel):
    vehicles: List[Dict]

class PredictionResponse(BaseModel):
    congestion_score: float
    density_score: float
    speed_score: float
    proximity_score: float
    vehicle_count: int

class HotspotRequest(BaseModel):
    vehicles: List[Dict]
    threshold: Optional[float] = 70.0

class Hotspot(BaseModel):
    lat: float
    lon: float
    vehicle_count: int
    congestion_score: float

class HotspotsResponse(BaseModel):
    hotspots: List[Hotspot]
    total_hotspots: int

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "SmartMove ML Service",
        "status": "running",
        "version": "1.0.0",
        "endpoints": {
            "predict": "/predict",
            "hotspots": "/hotspots",
            "health": "/health"
        }
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model": "CongestionModel",
        "ready": True
    }

@app.post("/predict", response_model=PredictionResponse)
async def predict_congestion(request: PredictionRequest):
    """
    Predict traffic congestion based on vehicle data
    
    Args:
        request: PredictionRequest containing list of vehicles
        
    Returns:
        PredictionResponse with congestion scores
    """
    try:
        vehicles = request.vehicles
        
        if not vehicles:
            return PredictionResponse(
                congestion_score=0.0,
                density_score=0.0,
                speed_score=0.0,
                proximity_score=0.0,
                vehicle_count=0
            )
        
        # Get prediction from model
        prediction = congestion_model.predict_congestion(vehicles)
        
        return PredictionResponse(**prediction)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.post("/hotspots", response_model=HotspotsResponse)
async def identify_hotspots(request: HotspotRequest):
    """
    Identify traffic congestion hotspots
    
    Args:
        request: HotspotRequest containing vehicles and threshold
        
    Returns:
        HotspotsResponse with list of hotspots
    """
    try:
        vehicles = request.vehicles
        threshold = request.threshold
        
        # Get hotspots from model
        hotspots = congestion_model.predict_hotspots(vehicles, threshold)
        
        return HotspotsResponse(
            hotspots=hotspots,
            total_hotspots=len(hotspots)
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Hotspot detection error: {str(e)}")

@app.get("/model/info")
async def model_info():
    """Get model information"""
    return {
        "model_type": "Heuristic Congestion Model",
        "features": [
            "Vehicle density calculation",
            "Speed-based congestion",
            "Proximity analysis",
            "Hotspot detection"
        ],
        "weights": {
            "vehicle_density": congestion_model.vehicle_density_weight,
            "speed": congestion_model.speed_weight,
            "proximity": congestion_model.proximity_weight
        }
    }

if __name__ == "__main__":
    print("🚀 Starting SmartMove ML Service...")
    print("📊 Model: CongestionModel")
    print("🌐 Server: http://localhost:8000")
    print("📚 Docs: http://localhost:8000/docs")
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
