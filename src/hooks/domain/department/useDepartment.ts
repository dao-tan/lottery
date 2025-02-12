import {useQuery} from "@tanstack/react-query";
import {DepartmentRepo} from "@/src/hooks/domain/department/departmentRepo";

const enum DepartmentQueryKey {
    get = 'get',
    getUserOfDepartment = 'getUserOfDepartment',
}

const useGetUserOfDepartmentQuery = (id: string) =>
    useQuery({
        queryKey: [DepartmentQueryKey.getUserOfDepartment],
        queryFn: () => DepartmentRepo.getUserOfDepartment(id),
    });

const useGetDepartmentQuery = () =>
    useQuery({
        queryKey: [DepartmentQueryKey.get],
        queryFn: () => DepartmentRepo.get(),
    });


export const useDepartment = () => ({
    useGetUserOfDepartmentQuery,
    useGetDepartmentQuery
})