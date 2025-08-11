import { setItem } from "../../../common/local_storage";
import { apiClient } from "../../../services/instance"; // Adjust this line if you're using axios instead
import { Response } from "../../response.types";
import { UserReq } from "../user/types";
import { ContractRes } from "./types";


export const ContractService = {
    async getContracts(userId: string) {
        console.log(`getContracts userId: ${userId}`);

        var res = (await apiClient.get<Response<ContractRes[]>>(`/api/contract-versions`, {
            params:{userId:userId, isUsed: true}
        })).data.data;
        console.log(`getContracts response:`, res);
//         const res: ContractRes[] = [
//   {
//     contractVersionId: "2b15c0ca-3e8e-4ed7-b273-733245c26300",
//     parentVersionId: null,
//     parentVersionName: null,
//     parentVersionCode: null,
//     contractVersionCode: "HĐLĐ-2024-001",
//     signingDate: "2024-01-02T00:00:00Z",
//     departmentId: "dep-001",
//     departmentName: "Phòng Kinh Doanh",
//     contractTypeId: "ct-001",
//     contractTypeName: "Hợp đồng lao động xác định thời hạn",
//     contractVersionName: "Hợp đồng 1 năm",
//     employeeId: "emp-001",
//     employeeName: "Nguyễn Văn A",
//     employeeCode: "E001",
//     jobPositionId: "pos-001",
//     jobPositionName: "Nhân viên kinh doanh",
//     jobTitleId: "title-001",
//     jobTitleName: "Chuyên viên",
//     contractPeriodId: "cp-001",
//     contractPeriodName: "12 tháng",
//     workTypeId: "wt-001",
//     workTypeName: "Toàn thời gian",
//     effectiveDate: "2024-01-05T00:00:00Z",
//     expiryDate: "2025-01-05T00:00:00Z",
//     signedById: "signer-001",
//     signedByName: "Trần Thị B",
//     signedByJobTitle: "Giám đốc nhân sự",
//     signingStatusId: "ss-001",
//     signingStatusName: "Đã ký",
//     contractStatusId: "CONTRACT_STATUS_DONE",
//     contractStatusName: "Có hiệu lực",
//     contractStatusColor: "#0093D8",
//     salaryBasic: 15000000,
//     salarySocialInsurance: 15000000,
//     salaryRate: 1,
//     abstract: "Hợp đồng làm việc 12 tháng với mức lương cơ bản 15 triệu.",
//     remark: "Tự động gia hạn nếu hai bên đồng ý.",
//     isUsed: true,
//     inverseParentVersion: []
//   },
//   {
//     contractVersionId: "cv-002",
//     parentVersionId: null,
//     parentVersionName: null,
//     parentVersionCode: null,
//     contractVersionCode: "HĐTV-2023-002",
//     signingDate: "2023-06-25T00:00:00Z",
//     departmentId: "dep-002",
//     departmentName: "Phòng IT",
//     contractTypeId: "ct-002",
//     contractTypeName: "Hợp đồng thử việc",
//     contractVersionName: "Thử việc 3 tháng",
//     employeeId: "emp-002",
//     employeeName: "Lê Văn C",
//     employeeCode: "E002",
//     jobPositionId: "pos-002",
//     jobPositionName: "Lập trình viên",
//     jobTitleId: "title-002",
//     jobTitleName: "Nhân viên",
//     contractPeriodId: "cp-002",
//     contractPeriodName: "3 tháng",
//     workTypeId: "wt-001",
//     workTypeName: "Toàn thời gian",
//     effectiveDate: "2023-07-01T00:00:00Z",
//     expiryDate: "2023-09-30T00:00:00Z",
//     signedById: "signer-002",
//     signedByName: "Nguyễn Văn D",
//     signedByJobTitle: "Trưởng phòng IT",
//     signingStatusId: "ss-002",
//     signingStatusName: "Đã ký",
//     contractStatusId: "CONTRACT_STATUS_NEW",
//     contractStatusName: "Hết hiệu lực",
//     contractStatusColor: "#FF0000",
//     salaryBasic: 10000000,
//     salarySocialInsurance: 0,
//     salaryRate: 0.8,
//     abstract: "Hợp đồng thử việc cho vị trí lập trình viên.",
//     remark: "Chuyển sang HĐLĐ chính thức sau khi thử việc.",
//     isUsed: false,
//     inverseParentVersion: []
//   }
// ];

        return res;
    },
    async getById(contractId: string) {
        var res = (await apiClient.get<Response<ContractRes>>(`/api/contract-versions/${encodeURIComponent(contractId)}`)).data.data;
        return res;
    },
};
