import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AsyncStateView, ListKeyValue, ScreenScaffold } from '../../components';
import { useAsyncResource } from '../../hooks';
import { studentService } from '../../services';
import { Colors, Fonts } from '../../utils';

interface DefenseCouncilMember {
  HoTen?: string;
  ChucDanh?: string;
  NhiemVu?: string;
  DonVi?: string;
}

interface DefenseCoStudent {
  MaSV?: string;
  HoTen?: string;
  Lop?: string;
}

interface DefenseInfoPayload {
  TenDeTai?: string;
  SoQuyetDinhThanhLapHoiDong?: string;
  NgayQuyetDinhThanhLapHoiDong?: string;
  NgayBaoVe?: string;
  GioBaoVe?: string;
  PhongBaoVe?: string;
  thongTinHoiDong?: DefenseCouncilMember[];
  thongTinLuanVanSinhVien?: DefenseCoStudent[];
}

/**
 * Reconstructed 1:1 from Metro Module 2486 (ThesisDefenseScheduleScreen)
 */
export function ThesisDefenseScheduleScreen(): React.ReactElement {
  const { data, loading, error, reload } = useAsyncResource<DefenseInfoPayload | null>(
    async () => {
      const res = await studentService.fetchThongTinHoiDong();
      if (Array.isArray(res)) {
        return (res[0] ?? null) as DefenseInfoPayload | null;
      }
      return (res ?? null) as DefenseInfoPayload | null;
    },
    null
  );

  return (
    <ScreenScaffold title="Lịch bảo vệ khóa luận / đồ án">
      <AsyncStateView
        loading={loading}
        error={error}
        isEmpty={!data}
        emptyMessage="Chưa có thông tin lịch bảo vệ khóa luận tốt nghiệp."
        onRetry={reload}
      >
        <View style={styles.card}>
          <Text style={styles.title}>{data?.TenDeTai ?? 'Đề tài tốt nghiệp'}</Text>
          <ListKeyValue label="Số quyết định" value={data?.SoQuyetDinhThanhLapHoiDong ?? '—'} />
          <ListKeyValue label="Ngày quyết định" value={data?.NgayQuyetDinhThanhLapHoiDong ?? '—'} />
          <ListKeyValue label="Ngày bảo vệ" value={data?.NgayBaoVe ?? '—'} />
          <ListKeyValue label="Giờ bảo vệ" value={data?.GioBaoVe ?? '—'} />
          <ListKeyValue label="Phòng bảo vệ" value={data?.PhongBaoVe ?? '—'} />
        </View>

        {(data?.thongTinHoiDong ?? []).length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>Hội đồng chấm khóa luận</Text>
            {(data?.thongTinHoiDong ?? []).map((member, idx) => (
              <ListKeyValue
                key={member.HoTen ?? String(idx)}
                label={member.NhiemVu ?? `Thành viên ${idx + 1}`}
                value={`${member.ChucDanh ? `${member.ChucDanh} ` : ''}${member.HoTen ?? '—'}`}
              />
            ))}
          </View>
        ) : null}

        {(data?.thongTinLuanVanSinhVien ?? []).length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>Sinh viên cùng thực hiện</Text>
            {(data?.thongTinLuanVanSinhVien ?? []).map((sv, idx) => (
              <ListKeyValue key={sv.MaSV ?? String(idx)} label={sv.MaSV ?? 'SV'} value={sv.HoTen ?? '—'} />
            ))}
          </View>
        ) : null}
      </AsyncStateView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    gap: 6,
  },
  title: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.primary.p900, marginBottom: 4 },
  sectionHeader: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.neutral.textPrimary, marginBottom: 4 },
});

