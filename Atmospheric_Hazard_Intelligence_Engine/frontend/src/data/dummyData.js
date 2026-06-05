// Matches your actual DB schema

export const locations = [
  { location_id: 1, city_name: "Lahore",    country: "Pakistan", region: "Punjab",      population_density: 6318 },
  { location_id: 2, city_name: "Beijing",   country: "China",    region: "North China", population_density: 1334 },
  { location_id: 3, city_name: "Delhi",     country: "India",    region: "NCR",         population_density: 11320 },
  { location_id: 4, city_name: "London",    country: "UK",       region: "Greater London", population_density: 5701 },
  { location_id: 5, city_name: "New York",  country: "USA",      region: "Northeast",   population_density: 10194 },
];

export const airQualityTrend = [
  { month: "Jan", lahore: 187, beijing: 210, delhi: 230, london: 42, newYork: 58 },
  { month: "Feb", lahore: 175, beijing: 195, delhi: 215, london: 38, newYork: 52 },
  { month: "Mar", lahore: 160, beijing: 178, delhi: 198, london: 35, newYork: 48 },
  { month: "Apr", lahore: 145, beijing: 155, delhi: 178, london: 30, newYork: 44 },
  { month: "May", lahore: 132, beijing: 140, delhi: 160, london: 28, newYork: 40 },
  { month: "Jun", lahore: 120, beijing: 125, delhi: 142, london: 25, newYork: 36 },
  { month: "Jul", lahore: 115, beijing: 118, delhi: 130, london: 22, newYork: 32 },
  { month: "Aug", lahore: 128, beijing: 130, delhi: 145, london: 24, newYork: 35 },
  { month: "Sep", lahore: 148, beijing: 150, delhi: 168, london: 28, newYork: 42 },
  { month: "Oct", lahore: 168, beijing: 172, delhi: 192, london: 35, newYork: 50 },
  { month: "Nov", lahore: 190, beijing: 200, delhi: 218, london: 40, newYork: 56 },
  { month: "Dec", lahore: 205, beijing: 220, delhi: 235, london: 45, newYork: 62 },
];

export const pollutantsData = [
  { city: "Lahore",   co2: 420, so2: 38, no2: 72, pm25: 95,  pm10: 148, co: 12 },
  { city: "Beijing",  co2: 435, so2: 52, no2: 88, pm25: 110, pm10: 165, co: 15 },
  { city: "Delhi",    co2: 428, so2: 45, no2: 80, pm25: 125, pm10: 180, co: 14 },
  { city: "London",   co2: 398, so2: 12, no2: 35, pm25: 18,  pm10: 28,  co: 4  },
  { city: "New York", co2: 405, so2: 18, no2: 42, pm25: 22,  pm10: 35,  co: 5  },
];

export const weatherData = [
  { month: "Jan", temperature: 12, humidity: 72, rainfall: 18, wind_speed: 8  },
  { month: "Feb", temperature: 15, humidity: 68, rainfall: 14, wind_speed: 9  },
  { month: "Mar", temperature: 21, humidity: 60, rainfall: 20, wind_speed: 11 },
  { month: "Apr", temperature: 28, humidity: 52, rainfall: 12, wind_speed: 13 },
  { month: "May", temperature: 34, humidity: 45, rainfall: 8,  wind_speed: 14 },
  { month: "Jun", temperature: 38, humidity: 55, rainfall: 35, wind_speed: 12 },
  { month: "Jul", temperature: 36, humidity: 75, rainfall: 85, wind_speed: 10 },
  { month: "Aug", temperature: 35, humidity: 80, rainfall: 90, wind_speed: 9  },
  { month: "Sep", temperature: 32, humidity: 70, rainfall: 42, wind_speed: 10 },
  { month: "Oct", temperature: 26, humidity: 62, rainfall: 15, wind_speed: 8  },
  { month: "Nov", temperature: 19, humidity: 66, rainfall: 12, wind_speed: 7  },
  { month: "Dec", temperature: 13, humidity: 74, rainfall: 16, wind_speed: 8  },
];

export const emissionSources = [
  { source_type: "Industrial",   emission_rate: 4820, city: "Lahore",   is_active: true  },
  { source_type: "Transport",    emission_rate: 3150, city: "Lahore",   is_active: true  },
  { source_type: "Power Plants", emission_rate: 5600, city: "Beijing",  is_active: true  },
  { source_type: "Agriculture",  emission_rate: 1200, city: "Delhi",    is_active: true  },
  { source_type: "Residential",  emission_rate: 980,  city: "London",   is_active: false },
  { source_type: "Waste",        emission_rate: 640,  city: "New York", is_active: true  },
];

export const disasterEvents = [
  { disaster_id: 1, city: "Lahore",   disaster_type: "Smog Crisis",  severity_level: "Critical", started_at: "2023-11-15", ended_at: "2023-12-10", affected_area_km2: 1200, casualties_count: 0   },
  { disaster_id: 2, city: "Delhi",    disaster_type: "Heatwave",     severity_level: "High",     started_at: "2023-05-20", ended_at: "2023-06-02", affected_area_km2: 3200, casualties_count: 142 },
  { disaster_id: 3, city: "Beijing",  disaster_type: "Dust Storm",   severity_level: "High",     started_at: "2023-04-10", ended_at: "2023-04-13", affected_area_km2: 8500, casualties_count: 0   },
  { disaster_id: 4, city: "New York", disaster_type: "Wildfire Smoke",severity_level:"Moderate", started_at: "2023-06-07", ended_at: "2023-06-09", affected_area_km2: 500,  casualties_count: 0   },
  { disaster_id: 5, city: "Delhi",    disaster_type: "Flood",        severity_level: "High",     started_at: "2023-07-28", ended_at: null,          affected_area_km2: 420,  casualties_count: 38  },
];

export const evacuationZones = [
  { zone_id: 1, disaster_id: 2, city: "Delhi",   zone_name: "Zone A — Central",    radius_km: 15, evacuation_status: "cleared",    issued_at: "2023-05-21" },
  { zone_id: 2, disaster_id: 5, city: "Delhi",   zone_name: "Zone B — Riverside",  radius_km: 8,  evacuation_status: "active",     issued_at: "2023-07-28" },
  { zone_id: 3, disaster_id: 3, city: "Beijing", zone_name: "Zone C — Industrial", radius_km: 22, evacuation_status: "monitoring", issued_at: "2023-04-10" },
];

export const alertsData = [
  { alert_id: 1, city: "Lahore",   alert_level: "Hazardous",   triggered_at: "2023-11-16 08:00", aqi_threshold: 300, message: "AQI exceeds 300 — avoid outdoor activity"          },
  { alert_id: 2, city: "Delhi",    alert_level: "Very Unhealthy",triggered_at:"2023-05-22 12:00", aqi_threshold: 250, message: "Extreme heat combined with poor air quality"        },
  { alert_id: 3, city: "Beijing",  alert_level: "Unhealthy",   triggered_at: "2023-04-11 06:00", aqi_threshold: 200, message: "PM2.5 levels critical — wear N95 mask outdoors"     },
  { alert_id: 4, city: "New York", alert_level: "Moderate",    triggered_at: "2023-06-08 14:00", aqi_threshold: 100, message: "Wildfire smoke drifting from Canada"                },
  { alert_id: 5, city: "Delhi",    alert_level: "Hazardous",   triggered_at: "2023-07-29 09:00", aqi_threshold: 300, message: "Flood-related contamination — boil water advisory"  },
];

export const monthlyTrend = [
  { month: "Jan 23", avg_aqi: 188, max_aqi: 240, dominant_pollutant: "PM2.5" },
  { month: "Mar 23", avg_aqi: 162, max_aqi: 198, dominant_pollutant: "PM10"  },
  { month: "May 23", avg_aqi: 134, max_aqi: 168, dominant_pollutant: "NO2"   },
  { month: "Jul 23", avg_aqi: 118, max_aqi: 145, dominant_pollutant: "CO2"   },
  { month: "Sep 23", avg_aqi: 150, max_aqi: 185, dominant_pollutant: "PM2.5" },
  { month: "Nov 23", avg_aqi: 192, max_aqi: 248, dominant_pollutant: "PM2.5" },
];