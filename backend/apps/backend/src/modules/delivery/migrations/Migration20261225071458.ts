import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261225071458 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "courier_booking" drop constraint if exists "courier_booking_order_id_unique";`);
    this.addSql(`create table if not exists "courier_booking" ("id" text not null, "order_id" text not null, "status" text check ("status" in ('waiting', 'booking', 'booked', 'shipped', 'delivered', 'returning', 'returned', 'attention', 'manual', 'cancelled')) not null default 'waiting', "book_after" timestamptz null, "tries" integer not null default 0, "ref_no" integer not null default 1, "unsure" boolean not null default false, "waybill" text null, "fulfillment_id" text null, "courier_status" text null, "checked_at" timestamptz null, "problem" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "courier_booking_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_courier_booking_deleted_at" ON "courier_booking" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_courier_booking_order_id_unique" ON "courier_booking" ("order_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_courier_booking_status" ON "courier_booking" ("status") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "courier_config" ("id" text not null, "auto" boolean not null default false, "wait_minutes" integer not null default 30, "pickup_location" text not null default '', "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "courier_config_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_courier_config_deleted_at" ON "courier_config" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "courier_booking" cascade;`);

    this.addSql(`drop table if exists "courier_config" cascade;`);
  }

}
