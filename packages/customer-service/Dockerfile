FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY tsconfig*.json ./

COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/contracts/tsconfig.json packages/contracts/tsconfig.json

COPY packages/customer-service/package*.json packages/customer-service/
COPY packages/customer-service/tsconfig.json packages/customer-service/tsconfig.json

RUN npm install

COPY packages/contracts packages/contracts
COPY packages/customer-service packages/customer-service

RUN npm run build --workspace=@project/contracts
RUN npm run build --workspace=customer-service

WORKDIR /app/packages/customer-service

EXPOSE 3001

CMD ["npm", "start"]