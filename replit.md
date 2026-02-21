# Sahay - Hyperlocal Instant Help Platform

## Overview
Sahay is a real-time Need Help / Offer Help mobile platform where nearby people can request or provide help for anything - rides, vehicle breakdown, delivery, electrician/plumber, emergency small assistance, and more.

## Architecture
- **Frontend**: Expo React Native with Expo Router (file-based routing)
- **Backend**: Express.js server on port 5000 (for API and landing page)
- **State Management**: AsyncStorage for local persistence, React Context for auth
- **Fonts**: Inter (Google Fonts)
- **UI**: Custom design system with trust colors (Blue + Green)

## Key Screens
1. **Onboarding** - Name, phone, profession selection
2. **Home** - Need Help / Offer Help action cards, categories
3. **Need Help** - Step-based posting flow (category, description, urgency, payment)
4. **Offer Help** - Profession-filtered nearby requests
5. **Chat** - WhatsApp-style messaging with safety features
6. **Complete** - OTP verification, rating, review
7. **Activity** - Request history and status tracking
8. **Profile** - User info, trust score, stats, earnings

## User Preferences
- Android-first design
- Clean modern startup UI
- Blue (trust) + Green (help/action) color scheme
- Card-based layout with high white space
- Utility-first approach

## Recent Changes
- Initial build: Complete app with all screens
- Profession-based filtering for offer help
- OTP completion flow
- Trust & safety UI throughout
