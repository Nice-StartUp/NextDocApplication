import { Injectable, LoggerService, LogLevel } from '@nestjs/common';
import { requestContext } from './request-context';

const PRIORITY: Record<LogLevel, number> = {
  verbose: 0,
  debug: 1,
  log: 2,
  warn: 3,
  error: 4,
  fatal: 5,
};

const COLORS: Record<LogLevel, string> = {
  verbose: '\x1b[36m',
  debug: '\x1b[35m',
  log: '\x1b[32m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  fatal: '\x1b[41m',
};

const SENSITIVE = /password|passwd|token|secret|authorization|cookie|otp|api[-_]?key/i;

@Injectable()
export class AppLogger implements LoggerService {
  private readonly minLevel: number =
    PRIORITY[process.env.LOG_LEVEL as LogLevel] ?? PRIORITY.log;
  private readonly isProd = process.env.NODE_ENV === 'production';

  log(message: unknown, ...params: unknown[]) {
    this.write('log', message, params);
  }
  error(message: unknown, ...params: unknown[]) {
    this.write('error', message, params);
  }
  warn(message: unknown, ...params: unknown[]) {
    this.write('warn', message, params);
  }
  debug(message: unknown, ...params: unknown[]) {
    this.write('debug', message, params);
  }
  verbose(message: unknown, ...params: unknown[]) {
    this.write('verbose', message, params);
  }
  fatal(message: unknown, ...params: unknown[]) {
    this.write('fatal', message, params);
  }

  private write(level: LogLevel, message: unknown, params: unknown[]) {
    if (PRIORITY[level] < this.minLevel) return;

    const rest = params.filter((p) => p !== undefined);
    let context: string | undefined;
    let stack: string | undefined;

    // Nest passes the context as the last string argument
    const last = rest[rest.length - 1];
    if (typeof last === 'string' && !this.isStack(last)) {
      context = last;
      rest.pop();
    }

    const stackIndex = rest.findIndex((p) => typeof p === 'string' && this.isStack(p));
    if (stackIndex !== -1) stack = rest.splice(stackIndex, 1)[0] as string;

    if (message instanceof Error) {
      stack ??= message.stack;
      message = message.message;
    }

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      context,
      requestId: requestContext.getStore()?.requestId,
      message: this.sanitize(message),
      data: rest.length ? this.sanitize(rest) : undefined,
      stack,
    };

    const stream = PRIORITY[level] >= PRIORITY.error ? process.stderr : process.stdout;
    stream.write((this.isProd ? JSON.stringify(entry) : this.pretty(entry)) + '\n');
  }

  private pretty(e: {
    timestamp: string;
    level: LogLevel;
    context?: string;
    requestId?: string;
    message: unknown;
    data?: unknown;
    stack?: string;
  }) {
    const msg = typeof e.message === 'string' ? e.message : JSON.stringify(e.message);
    return [
      e.timestamp,
      `${COLORS[e.level]}${e.level.toUpperCase().padEnd(7)}\x1b[0m`,
      e.context ? `[${e.context}]` : '',
      e.requestId ? `(${e.requestId})` : '',
      msg,
      e.data ? JSON.stringify(e.data) : '',
      e.stack ? `\n${e.stack}` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  private isStack(value: string) {
    return /\n\s+at /.test(value);
  }

  // Redacts sensitive keys and makes values safe for JSON.stringify
  private sanitize(value: unknown, seen: WeakSet<object> = new WeakSet()): unknown {
    if (typeof value === 'bigint') return value.toString();
    if (value === null || typeof value !== 'object') return value;
    if (value instanceof Error) {
      return { name: value.name, message: value.message, stack: value.stack };
    }
    // Dates, Mongo ObjectIds, Mongoose documents
    const json = (value as { toJSON?: () => unknown }).toJSON;
    if (typeof json === 'function') {
      return this.sanitize(json.call(value), seen);
    }
    if (seen.has(value)) return '[Circular]';
    seen.add(value);

    const result = Array.isArray(value)
      ? value.map((v) => this.sanitize(v, seen))
      : Object.fromEntries(
          Object.entries(value).map(([k, v]) => [
            k,
            SENSITIVE.test(k) ? '[REDACTED]' : this.sanitize(v, seen),
          ]),
        );

    seen.delete(value);
    return result;
  }
}
