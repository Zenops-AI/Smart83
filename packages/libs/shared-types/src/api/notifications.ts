import { NotificationType } from '../enums/notificationType';

export interface Notification { id: string; userId: string; type: NotificationType; message: string; read: boolean; createdAt: Date; };
