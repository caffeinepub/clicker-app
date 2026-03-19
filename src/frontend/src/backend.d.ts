import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type ButtonId = string;
export type Time = bigint;
export interface backendInterface {
    createButton(id: ButtonId, name: string): Promise<void>;
    deleteButton(id: ButtonId): Promise<void>;
    incrementButton(id: ButtonId): Promise<void>;
    listButtons(): Promise<Array<[ButtonId, {
            name: string;
            count: bigint;
            lastClicked: Time;
        }]>>;
}
