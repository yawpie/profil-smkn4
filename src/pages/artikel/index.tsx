import PublicationPage from "@/components/portal/PublicationPage";
import { publicationProps } from "@/utils/publications";
export const getServerSideProps = publicationProps(true, false);
export default PublicationPage;
