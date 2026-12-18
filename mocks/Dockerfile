FROM public.ecr.aws/docker/library/node:24-bookworm-slim
WORKDIR /app

RUN printf '{"type":"module"}\n' > /app/package.json
COPY mocks/electroco/server.js ./mocks/electroco/server.js
COPY mocks/aquaco/server.js ./mocks/aquaco/server.js
COPY mocks/topupnet/server.js ./mocks/topupnet/server.js

USER node
EXPOSE 4001 4002 4003
CMD ["node", "mocks/electroco/server.js"]
