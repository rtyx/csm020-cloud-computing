// Allow console.log, console.error, console.warn, and console.debug
/* eslint-disable no-console */

const logger = {
    info: (...args) => {
        if (process.env.NODE_ENV !== 'test') {
            console.log(...args);
        }
    },
    error: (...args) => {
        if (process.env.NODE_ENV !== 'test') {
            console.error(...args);
        }
    },
    warn: (...args) => {
        if (process.env.NODE_ENV !== 'test') {
            console.warn(...args);
        }
    },
    debug: (...args) => {
        if (process.env.NODE_ENV === 'development') {
            console.debug(...args);
        }
    },
};

module.exports = logger;
