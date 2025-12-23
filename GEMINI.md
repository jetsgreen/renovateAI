# Project Overview

This is a React-based web application that serves as an AI Studio. It allows users to work on AI projects, save them, and manage billing. The application uses Firebase for user authentication and data storage, and it integrates with a Gemini API for its AI capabilities.

The frontend is built with React and TypeScript, styled with Tailwind CSS. Vite is used as the build tool.

## Building and Running

### Prerequisites
- Node.js
- A Gemini API key

### Running the application
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file in the root of the project and add your Gemini API key:
   ```
   API_KEY=your-api-key
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### Building the application
To create a production build, run the following command:
```bash
npm run build
```

## Development Conventions

- The project uses TypeScript.
- Styling is done using Tailwind CSS.
- The project follows the standard React project structure with components, pages, services, and context separated into their own directories.
- Routing is handled by `react-router-dom`.
- Firebase is used for the backend, including authentication and database.
- State management seems to be handled with a combination of React's built-in state and context API.
