import React from "react";
import { FormControlLabel, Switch } from "@mui/material";

// Import images from local directory
import IMG1 from "./images/img-1.jpg";
import IMG2 from "./images/img-2.jpg";
import IMG3 from "./images/img-3.jpg";
import IMG4 from "./images/img-4.jpg";
import IMG5 from "./images/img-5.jpg";
import IMG6 from "./images/img-6.jpeg";
import IMG7 from "./images/img-7.jpeg";
import IMG8 from "./images/img-8.jpg";
import IMG9 from "./images/img-9.jpg";

export default function CallSettingsDialog(props) {
    const images = [IMG1, IMG2, IMG3, IMG4, IMG5, IMG6, IMG7, IMG8, IMG9];

    const changeBackgroundImage = (img, event) => {
        event.preventDefault();
        props.changeBackground("image", img);
    };

    const onBlurChange = (e) => {
        if (e.target.checked) {
            props.changeBackground("blur", 10);
        } else {
            props.changeBackground("blur", 0);
        }
    };

    return (
        <div className="call-settings-container" style={{ padding: "10px 28px 80px" }}>
            <FormControlLabel
                control={<Switch onChange={onBlurChange} />}
                label="Blurred Background"
            />

            <h4 className="mt-5 text-lg font-bold">Choose Background Image</h4>
            <div style={{ flexWrap: "wrap" }} className="flex gap-3 mt-4">
                <a href="#" onClick={(e) => { e.preventDefault(); props.changeBackground('original', null); }}>
                    <img className="bg-img-thumb w-24 h-16 object-cover rounded cursor-pointer border-2 border-transparent hover:border-primary-500"
                        src={'https://t4.ftcdn.net/jpg/04/70/29/97/360_F_470299797_UD0eoVMMSUbHCcNJCdv2t8B2g1GVqYgs.jpg'}
                        alt="Default" />
                </a>
                {images.map((imgObj, i) => (
                    <a key={i} href="#" onClick={(e) => changeBackgroundImage(imgObj, e)}>
                        <img className="bg-img-thumb w-24 h-16 object-cover rounded cursor-pointer border-2 border-transparent hover:border-primary-500"
                            src={imgObj}
                            alt={`Background ${i + 1}`} />
                    </a>
                ))}
            </div>
        </div>
    );
}
