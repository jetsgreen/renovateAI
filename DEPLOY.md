# Deploying to Firebase Hosting

This document provides step-by-step instructions on how to deploy your React application to Firebase Hosting.

## Prerequisites

- A Firebase project. If you don't have one, create one at the [Firebase Console](https://console.firebase.google.com/).
- The Firebase CLI. If you don't have it installed, open your terminal and run the following command:
  ```bash
  npm install -g firebase-tools
  ```

## Step 1: Login to Firebase

In your terminal, run the following command to log in to your Firebase account:

```bash
firebase login
```

This will open a browser window for you to authenticate with your Google account.

## Step 2: Initialize Firebase in Your Project

Navigate to the root directory of your project in the terminal and run the following command:

```bash
firebase init
```

This command will start the Firebase initialization process. You will be asked a series of questions:

1.  **Which Firebase features do you want to set up?**
    -   Use the arrow keys to navigate to `Hosting: Configure files for Firebase Hosting and (optionally) set up GitHub Action deploys`.
    -   Press the spacebar to select it, and then press Enter.

2.  **Please select an option:**
    -   Select `Use an existing project` and choose the Firebase project you want to use from the list.

3.  **What do you want to use as your public directory?**
    -   Type `dist` and press Enter. The `npm run build` command creates the production build in the `dist` directory.

4.  **Configure as a single-page app (rewrite all urls to /index.html)?**
    -   Type `y` and press Enter. This is important for single-page applications like React.

5.  **Set up automatic builds and deploys with GitHub?**
    -   Type `n` and press Enter for now. You can set this up later if you want.

After answering these questions, Firebase will create two files in your project: `firebase.json` and `.firebaserc`.

## Step 3: Build Your React App

Before you can deploy your application, you need to create a production build. In your terminal, run the following command:

```bash
npm run build
```

This command will create a `dist` directory in your project with the optimized production build of your application.

## Step 4: Deploy to Firebase Hosting

Now you are ready to deploy your application. In your terminal, run the following command:

```bash
firebase deploy
```

This command will upload the contents of your `dist` directory to Firebase Hosting. Once the deployment is complete, you will be given a URL where you can view your live application.

That's it! Your application is now deployed to Firebase Hosting.
