FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./

COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/contracts/tsconfig.json packages/contracts/tsconfig.json

COPY packages/pawn-loan-service/package*.json packages/pawn-loan-service/
COPY packages/pawn-loan-service/tsconfig.json packages/pawn-loan-service/tsconfig.json

RUN npm install

COPY packages/contracts packages/contracts
COPY packages/pawn-loan-service packages/pawn-loan-service

RUN npm run build --workspace=@project/contracts
RUN npm run build --workspace=pawn-loan-service

WORKDIR /app/packages/pawn-loan-service

EXPOSE 3002

CMD ["npm", "start"]