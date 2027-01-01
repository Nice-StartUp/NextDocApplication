import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("users")
export class User {

    @PrimaryGeneratedColumn("uuid")
    id: number;

    @Column({ type: "varchar" })
    name: string;

    @Column({ type: "varchar", unique: true })
    email: string;

    @Column({
        type: 'bigint',
        transformer: {
            to: (value?: number) => value,
            from: (value: string | null) => (value === null ? null : Number(value)),
        },
    })
    phone: number;

    @Column({ type: "varchar" })
    passwordHash: string;
}
