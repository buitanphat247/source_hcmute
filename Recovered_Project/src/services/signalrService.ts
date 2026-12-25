import {
  HttpTransportType,
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';
import { ENDPOINTS } from '../api';
import { ENV } from '../config';

export interface AttendanceSignalREventPayload {
  StudentID?: string;
  studentId?: string;
  LastMiddleName?: string;
  FirstName?: string;
  FullName?: string;
  studentName?: string;
  Note?: string;
  Status?: string;
  CheckedAt?: string;
}

export interface AttendanceHubCallbacks {
  onStudentCheckedIn?: (payload: AttendanceSignalREventPayload) => void;
  onReconnecting?: (error?: Error) => void;
  onReconnected?: (connectionId?: string) => void;
  onClosed?: (error?: Error) => void;
}

/**
 * SignalR /hubs/attendance client reconstructed 1:1 from Metro Module 2449 (LecturerTakeQRAttendanceScreen).
 */
export class AttendanceSignalRClient {
  private connection: HubConnection | null = null;

  buildConnection(accessToken?: string, baseUrl: string = ENV.ATTENDANCE_API_ENDPOINT): HubConnection {
    const cleanBase = baseUrl.replace(/\/$/, '');
    const hubUrl = `${cleanBase}${ENDPOINTS.ATTENDANCE.SIGNALR_HUB}`;

    const builder = new HubConnectionBuilder()
      .withUrl(hubUrl, {
        skipNegotiation: true,
        transport: HttpTransportType.WebSockets,
        accessTokenFactory: accessToken ? () => accessToken : undefined,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning);

    this.connection = builder.build();
    return this.connection;
  }

  async connect(
    groupKey: string,
    accessToken?: string,
    callbacks?: AttendanceHubCallbacks
  ): Promise<HubConnection> {
    const conn = this.connection ?? this.buildConnection(accessToken);

    if (callbacks?.onStudentCheckedIn) {
      conn.on('ReceiveCheckinAttendance', callbacks.onStudentCheckedIn);
      conn.on('StudentCheckedIn', callbacks.onStudentCheckedIn);
    }
    if (callbacks?.onReconnecting) {
      conn.onreconnecting(callbacks.onReconnecting);
    }
    if (callbacks?.onReconnected) {
      conn.onreconnected(callbacks.onReconnected);
    }
    if (callbacks?.onClosed) {
      conn.onclose(callbacks.onClosed);
    }

    if (conn.state === HubConnectionState.Disconnected) {
      await conn.start();
      if (groupKey) {
        await conn.invoke('JoinSession', groupKey).catch(async () => {
          await conn.invoke('JoinGroup', groupKey).catch(() => undefined);
        });
      }
    }
    return conn;
  }

  async invoke(methodName: string, ...args: unknown[]): Promise<unknown> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      throw new Error('Attendance SignalR hub is not connected.');
    }
    return this.connection.invoke(methodName, ...args);
  }

  async disconnect(): Promise<void> {
    if (!this.connection) {
      return;
    }
    try {
      await this.connection.stop();
    } finally {
      this.connection = null;
    }
  }

  getState(): HubConnectionState | null {
    return this.connection?.state ?? null;
  }
}

export const attendanceSignalRClient = new AttendanceSignalRClient();

