import StudentList, { studentProps } from "@/components/portal/StudentList";
export const getServerSideProps = studentProps(false);
export default StudentList;
