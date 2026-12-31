# OutPonged

OutPonged is a social networking platform for table tennis players, clubs, coaches, and enthusiasts.  
It connects the global table tennis community through player profiles, club listings, coaches, tournaments through an instagram-style feed.

## Features

- **User Authentication**: Google Sign-In via AWS Cognito (Amplify Auth)
- **Profiles**: Create and edit player profiles with photos, rankings, and achievements
- **Clubs**: Browse, join, and manage clubs (club owners can set join approval rules)
- **Tournaments**: View and track upcoming table tennis events
- **Feed**: Post updates, images, and news to the community
- **Search**: Find players and clubs with live search/autocomplete
- **Responsive UI**: Mobile-first Material-UI interface
- **Media Hosting**: Store and retrieve profile and post images via AWS S3

## Architecture

```mermaid
flowchart TB
    accTitle: OutPonged production architecture
    accDescr: Amplify Hosting delivers the React app. The browser uses a Cognito user pool for sign-in, an identity pool for S3 credentials, and API Gateway for JSON requests. Media moves directly between the browser and two S3 buckets. Lambda runs Express and uses Mongoose to access MongoDB Atlas.

    host["AWS Amplify Hosting<br/>CloudFront CDN"] -->|Serves the Vite build| app("React 18 in the browser<br/>Material UI 5 · Amplify JS")

    app <-->|OAuth code flow| users["Cognito user pool<br/>Issues ID tokens"]
    users <-->|Federated sign-in| google["Google"]
    app <-->|ID token exchange| identity["Cognito identity pool<br/>AWS credentials for S3"]
    app <-->|HTTPS · JSON| gateway["Amazon API Gateway<br/>HTTP API"]
    app <-->|Uploads and reads| media[("Amazon S3<br/>Post media bucket<br/>Profile photo bucket")]

    gateway -->|Lambda proxy| api["AWS Lambda · Node.js 22<br/>Express verifies ID tokens"]
    users -.->|Public signing keys| api
    api -.->|Read on cold start| config["SSM Parameter Store<br/>Encrypted MongoDB URI"]
    api <-->|Mongoose pool| db[("MongoDB Atlas<br/>person · club · post<br/>follow · postingLike")]
    api -.->|Logs and metrics| cw["Amazon CloudWatch<br/>Lambda alarms"]

    classDef client fill:#ba0018,color:#fff,stroke:#910014
    classDef service fill:#e5f0ff,color:#183454,stroke:#5781ad
    classDef auth fill:#f1ebfc,color:#4e3375,stroke:#8962ba
    classDef data fill:#e3f5ee,color:#104838,stroke:#408a74
    classDef support fill:#f5f6f8,color:#344456,stroke:#8895a4
    class app client
    class host,gateway,api service
    class users,identity,google auth
    class db,media data
    class config,cw support
```

[View full-size diagram (PNG)](outponged_architecture.png)

- **Sign-in** starts in Cognito’s hosted UI, where users can choose Google. `POST /person` uses the ID token’s `sub` and `email` claims to link an existing profile or create one.
- **Guests** can browse public profiles, clubs, and the feed. For protected requests, the [API client](src/api-client.js) sends a Cognito ID token as a bearer token. Express checks ownership or administrator permissions as needed.
- **Uploads** go directly from the browser to S3 using temporary AWS credentials. The API saves the [post media key](src/containers/Layout/Post/Post.jsx) in `post.fileUrl` and the [profile photo URL](src/containers/Layout/Person/Profile/EditProfile.jsx) in `person.pictureUrl`.
- **MongoDB Atlas** stores posts and comments in the same `post` collection. Lambda reuses its database connections across requests.

## Prerequisites

- **Node.js** 24 LTS (see [`.nvmrc`](.nvmrc))
- **npm** 11.x
- AWS Account with Amplify, S3, and Cognito configured
- MongoDB Atlas account and connection string

## Local Development

```bash
git clone https://github.com/Cyrus-Cursetjee/outponged.git
cd outponged
```

```bash
nvm install
npm ci
npm start
```

This will launch the app on http://localhost:3000.

## AWS Amplify Hosting

### Install Amplify CLI
```bash
npm install -g @aws-amplify/cli
```

### Initialize Amplify
```bash
amplify init
```

Live site: https://www.outponged.com

## To-Do / Roadmap

- **Personalized Feed Algorithm**  
  Use engagement and player connections to rank posts.
  
- **Club Approval System**  
  - Players request to join a club  
  - Club owner can approve or reject requests  
  - Option for open or restricted entry

- **Suggestions Forum**  
  Add a feedback section to the navigation bar.

- **UI/UX Enhancements**  
  - Dark theme with black and red accents  
  - Custom icons for each page  
  - Improved mobile responsiveness

- **Home Screen Improvements**  
  - Add a general community feed displaying public posts from all users.
