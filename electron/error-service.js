const { logger } = require("./logger-service");

function handleError(
    error,
    module = "APP"
) {

    const errorType =
        error instanceof Error
            ? error.name
            : "UnknownError";

    logger.error(
        `Operation failed (${errorType})`,
        module
    );

    return {
        success: false,
        message: "Operation failed. Please try again."
    };
}

function registerGlobalErrorHandlers() {

    process.on(
        "uncaughtExceptionMonitor",
        () => {

            logger.fatal(
                "Uncaught application exception",
                "PROCESS"
            );

        }
    );

    process.on(
        "unhandledRejection",
        () => {

            logger.fatal(
                "Unhandled promise rejection",
                "PROCESS"
            );

            process.exit(1);

        }
    );
}

module.exports = {
    handleError,
    registerGlobalErrorHandlers
};
