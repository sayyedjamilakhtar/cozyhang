class ApiError extends Error {
    statusCode: number;
    success: boolean;
    message: string;
    data: unknown | null;
    errors: unknown[];
    stack?: string;

    constructor(statusCode: number, message: string = "Something went wrong", errors: unknown[] = [], stack?: string) {
        super(message);
        this.message = message;
        this.data = null;
        this.errors = errors;
        this.success = false;
        this.statusCode = statusCode;
        
        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export default ApiError;