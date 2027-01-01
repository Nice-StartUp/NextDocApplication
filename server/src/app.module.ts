import { Logger, Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { LoggerModule } from './logger/logger.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as mysql from 'mysql2/promise';
import { ConfigModule, ConfigService  } from '@nestjs/config';
import { UserModule } from './user/user.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'server',
    }),
    LoggerModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          type: 'mysql',
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: configService.get<number>('DB_PORT', 3306),
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          database: configService.get<string>('DB_DATABASE'),
          autoLoadEntities: true,
          synchronize: true,
        };
      },
      dataSourceFactory: async (options) => {
        const logger = new Logger('Database');

        if (!options) {
          throw new Error('Invalid TypeORM options');
        }

        const { host, port, username, password, database } = options as {
          host: string;
          port: number;
          username: string;
          password: string;
          database: string;
        };

        try {
          const connection = await mysql.createConnection({
            host,
            port,
            user: username,
            password,
          });

          await connection.query(
            `CREATE DATABASE IF NOT EXISTS \`${database}\`;`,
          );
          await connection.end();
          logger.log(`Verified or created database: "${database}"`);

          const dataSource = await new DataSource(options).initialize();
          logger.log(`Connected to MySQL database: "${database}"`);

          return dataSource;
        } catch (error) {
          logger.error('Failed to initialize MySQL database', error);
          throw error;
        }
      },
    }),
    UserModule,

  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
