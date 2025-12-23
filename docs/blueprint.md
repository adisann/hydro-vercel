# **App Name**: SMARTFARM

## Core Features:

- User Authentication: Secure user login with Firebase Authentication, including email/password, clear error messages, and logout option.
- Real-time Monitoring Dashboard: Display real-time data from hydroponic sensors (temperature, humidity, TDS, water level) with color-coded indicators (green, yellow, red) for easy understanding of system status and fuzzy logic score.
- Plant Disease Detection: Allow users to upload or capture plant photos to identify diseases. Display the disease name, symptoms, severity, and simple treatment advice in plain language.
- AI Chatbot Assistant: Offer an AI-powered chatbot that answers questions in natural Indonesian about nutrients, diseases, and general hydroponics information. The LLM tool will provide short, easily understandable, and practical responses.
- Data Storage: Store sensor data, user profiles, and system status using Firestore for historical analysis and personalized experiences.
- IoT ESP32 Integration: Enable seamless data integration with ESP32-based IoT sensors for automated monitoring and control of the hydroponic system.

## Style Guidelines:

- Primary color: Soft green (#A7D1AB) to evoke a sense of nature and growth.
- Background color: Light beige (#F5F5DC) for a clean, non-distracting backdrop.
- Accent color: Muted orange (#D3B092) for alerts and important information.
- Body and headline font: 'PT Sans', a modern humanist sans-serif that combines clarity with approachability, making it great for both headlines and body text.
- Use large, intuitive icons for sensor data, system status, and navigation to enhance usability.
- Mobile-first design with a bottom navigation bar for easy access to Dashboard, Disease Detection, and Chatbot.
- Subtle transitions and animations for data updates and user interactions to enhance usability and provide visual feedback.