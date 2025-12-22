import Header from "./components/Header.jsx";
import Contacts from "./components/Contacts.jsx";
import ContactProvider, {useContacts} from "./context/ContactProvider.jsx";
import Notification from "./components/Notification.jsx";
import ContactsList from "./components/ContactsList.jsx";
import Modal from "./components/Modal.jsx";
import styles1 from "./components/Modal.module.css"


function App() {

    const {
        theme,
        page,
        notification,
        deleteContact,
        deleteSelectedContacts,
        deleteModal,
        bulkDeleteModal,
        closeDeleteModal,
        closeBulkDeleteModal,
        filteredContacts,
    } = useContacts();

    return (
        <div className={theme === "light" ? "lightMode" : "darkMode"}>
            {page === "homePage" && (
                <>
                    < Header/>
                    < ContactsList contacts={filteredContacts}/>
                </>
            )}

            {page === "addPage" && (
                < Contacts/>
            )}
            < Notification message={notification}/>


            {deleteModal && (
                <Modal onClose={() => closeDeleteModal()}>
                    <h3 className={styles1.text}>آیا مطمئن هستید که این مخاطب حذف شود؟</h3>
                    <button className={styles1.confirmButton} onClick={() => deleteContact()}>حذف</button>
                    <button className={styles1.cancelButton} onClick={() => closeDeleteModal()}>انصراف</button>
                </Modal>
            )}
            {bulkDeleteModal && (
                <Modal onClose={() => closeBulkDeleteModal()}>
                    <h3 className={styles1.text}>شما در حال حذف گروهی مخاطبین هستید</h3>
                    <h4 className={styles1.text}>آیا مطمئن هستید؟</h4>
                    <button className={styles1.confirmButton} onClick={() => deleteSelectedContacts()}>بله</button>
                    <button className={styles1.cancelButton} onClick={() => closeBulkDeleteModal()}>انصراف</button>
                </Modal>
            )}

        </div>
    )
}


export default function InnerApp() {
    return (
        <ContactProvider>
            <App/>
        </ContactProvider>
    );
}
