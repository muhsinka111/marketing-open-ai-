FROM node:24-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 PLAYWRIGHT_BROWSERS_PATH=/opt/browsers
COPY package*.json ./
RUN npm ci --include=dev
RUN npx playwright install --with-deps chromium --only-shell
COPY . .
RUN npm run build
USER node
CMD ["sh","-c","if [ \"$ROLE\" = worker ]; then exec npm run worker; else npm run migrate && exec npm start; fi"]
