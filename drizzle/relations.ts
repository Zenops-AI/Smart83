import { relations } from "drizzle-orm/relations";
import { users, bookmarks } from "./schema";

export const bookmarksRelations = relations(bookmarks, ({one}) => ({
	user: one(users, {
		fields: [bookmarks.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	bookmarks: many(bookmarks),
}));