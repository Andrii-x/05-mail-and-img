import pinoHttp from 'pino-http';

const logger = pinoHttp({
  transport:
    process.env.NODE_ENV === 'production'
      ? undefined
      : {
          target: 'pino-pretty',
          options: { colorize: true, singleLine: true },
        },
});

export default logger;