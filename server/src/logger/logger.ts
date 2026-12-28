import { Injectable, LoggerService, LogLevel } from '@nestjs/common';
import { relative } from 'path';
import { inspect } from 'util';

const COLORS: Record<LogLevel, string> = {
  log: '\x1b[32m',
  error: '\x1b[31m',
  warn: '\x1b[33m',
  debug: '\x1b[35m',
  verbose: '\x1b[36m',
  fatal: '\x1b[41m',
};

// Matches "at fn (/path/file.ts:10:5)" and "at /path/file.ts:10:5"
const FRAME = /(?:\(|at )((?:[A-Za-z]:)?[^():]+):(\d+):\d+\)?$/;

@Injectable()
export class AppLogger implements LoggerService {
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
    const rest = params.filter((p) => p !== undefined);

    // Nest passes the context as the last string; an error stack is multi-line
    const isStack = (p: unknown) => typeof p === 'string' && /\n\s+at /.test(p);
    const last = rest[rest.length - 1];
    const context =
      typeof last === 'string' && !isStack(last) ? (rest.pop() as string) : '';

    const text = [message, ...rest]
      .map((v) => (typeof v === 'string' ? v : inspect(v, { depth: 5 })))
      .join('\n');

    const location = this.getCallerLocation();
    const line = [
      new Date().toISOString(),
      `${COLORS[level]}${level.toUpperCase().padEnd(7)}\x1b[0m`,
      context && `[${context}]`,
      location && `(${location})`,
      text,
    ]
      .filter(Boolean)
      .join(' ');

    const stream =
      level === 'error' || level === 'fatal' ? process.stderr : process.stdout;
    stream.write(line + '\n');
  }

  private getCallerLocation(): string {
    const previousLimit = Error.stackTraceLimit;
    Error.stackTraceLimit = 30;
    const stack = new Error().stack ?? '';
    Error.stackTraceLimit = previousLimit;

    const frames = stack
      .split('\n')
      .slice(1)
      .map((f) => f.trim().match(FRAME))
      .filter((m): m is RegExpMatchArray => m !== null);

    const ownFile = frames[0]?.[1];
    const caller = frames.find(
      ([, file]) =>
        file !== ownFile &&
        !file.includes('node_modules') &&
        !file.startsWith('node:'),
    );

    if (!caller) return ''; // log came from inside NestJS or a library

    const file = caller[1].replace(/^file:\/\//, '');
    return `${relative(process.cwd(), file)}:${caller[2]}`;
  }
}
