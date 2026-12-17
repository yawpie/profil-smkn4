import StudentList, { studentProps } from "@/components/portal/StudentList";
export const getServerSideProps = studentProps(true);
export default StudentList;
