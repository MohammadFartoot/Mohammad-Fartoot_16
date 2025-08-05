import React, {useState, useEffect} from 'react';
import {useContacts} from "../context/ContactProvider.jsx";
import styles from './Contacts.module.css';
import Modal from "./Modal.jsx";
import inputs from "../constants/inputs.js";
import {v4} from "uuid";
import styles1 from "./Modal.module.css";


function Contacts() {

    const {
        page,
        setPage,
        showNotification,
        addContact,
        editContact,
        updateContact,
        closeEditContact,
    } = useContacts();


    const [contact, setContact] = useState({
        name: "",
        email: "",
        phone: "",
    });


    const [confirmType, setConfirmType] = useState(null)

    const changeHandler = (event) => {
        const name = event.target.name;
        const value = event.target.value;

        setContact((contact) => ({...contact, [name]: value}));
    }


    const addClickHandler = () => {
        if (!contact.name || !contact.email || !contact.phone) {
            showNotification("لطفا اطلاعات خود را به درستی وارد کنید", "error");
            return;
        }
        setConfirmType(editContact ? "edit" : "add");
    }

    const confirmHandler = () => {

        if (confirmType === "edit" && editContact) {

            updateContact({...contact, id: editContact.id});
            showNotification("مخاطب با موفقیت ویرایش شد", "success");
        } else if (confirmType === "add") {

            addContact({...contact, id: v4()})
            showNotification("مخاطب با موفقیت اضافه شد", "success");
        }
        setPage("homePage");
        setContact({
            name: "", email: "", phone: ""
        });
        setConfirmType(null);
    }

    useEffect(() => {
        if (editContact) {
            setContact(editContact);
        }
    }, [editContact]);


    const cancelHandler = () => {
        if (confirmType === "edit") {
            closeEditContact();
        }
        setConfirmType(null);
    }

    if (page === "addPage") {
        return (<>

                <form className={styles.form}>
                    {inputs.map((input, index) => (<div key={index} className={styles[input.name]}>
                        <p>{input.label}</p>

                        <input
                            type={input.type}
                            name={input.name}
                            value={contact[input.name]}
                            onChange={changeHandler}
                            required
                        />
                    </div>))}
                    <button type="button" onClick={addClickHandler}>{editContact ? "اعمال تغییرات" : "افزودن"}</button>
                </form>


                {confirmType && (
                    <Modal onClose={() => cancelHandler}>

                        <h3 className={styles1.text}>
                            {confirmType === "edit"
                                ? "شما در حال ویرایش یکی از مخاطبین هستید"
                                : "شما در حال افزودن مخاطب جدید هستید"
                            }
                        </h3>
                        <h4 className={styles1.text}>آیا مطمئن هستید؟</h4>
                        <button className={styles1.confirmButton} onClick={() => confirmHandler()}>بله</button>
                        <button className={styles1.cancelButton} onClick={() => cancelHandler()}>انصراف</button>
                    </Modal>
                )}
            </>
        );
    }
}


export default Contacts;