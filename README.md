
[ArwinVideo.webm](https://github.com/user-attachments/assets/067c7f58-6555-4831-8132-580e1ad426ee)






---

# Azure 3D Avatar and ChatGPT Integration

[![Github](https://img.shields.io/badge/GitHub-181717.svg?style=for-the-badge&logo=GitHub&logoColor=white)](https://github.com/frozzel/TALKING_AVATAR_BACKEND-MAIN)  [![DIGITALOCEAN](https://img.shields.io/badge/DigitalOcean-0080FF.svg?style=for-the-badge&logo=DigitalOcean&logoColor=white)](https://meta-vr-demo-kn8pf.ondigitalocean.app/)

**Live:** [cyrusgroupinnovations.com](https://cyrusgroupinnovations.com) (Cyrus Group assistant) · [cyrusgroupinnovations.com/demo](https://cyrusgroupinnovations.com/demo) (Harbor Street Tavern ordering demo)

## Overview

This MERN (MongoDB, Express.js, React.js, Node.js) application integrates an Azure-powered 3D avatar with advanced features such as animated voice, eye movement, and conversational capabilities powered by ChatGPT. The application creates an engaging, lifelike interaction experience, combining modern front-end design with robust back-end functionality.

[![Github license](https://img.shields.io/badge/Client-0275d8.svg)](https://meta-vr-demo-kn8pf.ondigitalocean.app/)   [![Github license](https://img.shields.io/badge/Server-0275d8.svg)](https://github.com/frozzel/TALKING_AVATAR_BACKEND-MAIN) 


## Features

### 3D Avatar Interaction
- Voice Animation: The 3D avatar syncs its mouth movements with real-time voice output.
- Eye Movement: The avatar exhibits realistic eye movements, enhancing engagement.
- Customizable Look and Feel: Easily configure avatar appearance via Azure's configuration options.

>[!TIP]
> A ThreeJS-powered virtual human being that uses a set of neat [Azure APIs](https://learn.microsoft.com/en-us/azure/cognitive-services/speech-service/how-to-speech-synthesis-viseme) to do some talking!

### Conversational AI
- ChatGPT Responses: Harnesses OpenAI's ChatGPT API for natural language understanding and responses.
- Contextual Conversations: Maintains context for multi-turn dialogue, making interactions feel seamless and human-like.

>[!NOTE]
> Open Ai Documentation [API DOC](https://platform.openai.com/docs/overview)

### Seamless Integration
- Real-Time Processing: Combines Azure avatar rendering with ChatGPT processing for smooth, real-time conversations.
- API-Driven: Uses RESTful APIs for efficient communication between front-end, back-end, and external services.

### Restaurant ordering demo (`/demo`)

A second page, built from the same avatar, where Arwin takes takeout orders for **Harbor Street Tavern**, a made-up restaurant. It has its own tavern scene, a branded server shirt and logo, a menu popover, and a live itemized order ticket (base price, paid add-ons, tax, total) that updates as you talk. Orders are handled by the separate `/api/demo` route on the [server](https://github.com/frozzel/CYRUS-SERVER), so the production assistant is untouched. Both pages share one bottom bar: Arwin's last reply, what you said, a mic button, and a text box for typing orders, phone numbers and emails. The ticket collapses to a pill on phones.

**Square POS (sandbox).** Confirmed orders are sent to a Square POS sandbox by the server. The ticket shows **"✓ Sent to Square POS · paid (test card)"** with the Square order ID, and after each change to the order it shows **"✓ Square agrees · $x"** when Square's own price matches the cart. Under the ticket, a see-through **Square API console** lists each Square call live (method, path, status, timing); it starts collapsed on phones. The price check is fetched separately after Arwin replies, so it never delays the voice response. Server details: [CYRUS-SERVER › Square POS integration](https://github.com/frozzel/CYRUS-SERVER#square-pos-integration-sandbox).

## Tech Stack
- MongoDB: Database for managing user data, session histories, and logs.
- Express.js: Back-end framework to manage server-side logic and API endpoints.
- React.js: Front-end framework for rendering the 3D avatar and managing user interactions.
- Node.js: Runtime for handling server-side operations and integrating Azure and OpenAI APIs.
- Azure 3D Avatar SDK: For rendering and controlling the animated avatar.
- OpenAI API: For ChatGPT integration to provide conversational AI capabilities.
- Square APIs (sandbox): Catalog, Orders and Payments, used by the restaurant demo to send confirmed orders to a POS.

---

## Setup

1. Clone the repository:

``` console
git clone <repository-url>
cd <repository-folder>
```

2. Install dependencies:

``` console
npm install
cd client
npm install
cd ..
```

3. Configure environment variables:

- Create a .env file in the root directory with: env
React:
``` .env
REACT_APP_ALTER_API=
REACT_APP_ROUTER_BASE=http://localhost:8080/
REACT_APP_ROUTER_API=http://localhost:8080/api/avatar
```
Server:
``` .env
AZURE_KEY=
AZURE_REGION=
OPENAI_API_KEY=
```
4. Start the application:
Server:
``` console
npm run dev
```

React:
``` console
npm run start
```
---

## Usage
- Front-End: Interact with the 3D avatar via the web interface.
- Back-End: Manage API requests, process avatar animations, and handle conversations.
- Customizations: Modify avatar settings and conversation flow through admin configurations.

## Future Enhancements
- Support for multi-language conversations.
- Advanced avatar gestures and emotional expressions.
- Integration with additional APIs for expanded functionality.

## Contributing

  Created by: [@frozzel](https://github.com/frozzel)
  
  Please contact me with questions at: [@frozzel](mailto:frozzel@me.com)

## License

  [![Github license](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)


Feel free to contribute to this project or reach out for support!

---

## Resources 
You'll also need https://github.com/bornfree/talking_avatar_backend for the text to speech conversion.
The text to speech and blendShapes converter for https://github.com/bornfree/talking_avatar.

>[!CAUTION]
> Resources for avatar only no chat gpt integration

