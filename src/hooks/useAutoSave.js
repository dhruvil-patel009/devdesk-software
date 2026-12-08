import {
    useEffect,
    useState,
    useRef
} from "react";

export default function useAutoSave({
    data,
    enabled,
    onSave,
    delay = 1500
}) {

    const [status, setStatus] =
        useState("idle");

    const saveRef = useRef(onSave);

    useEffect(() => {
        saveRef.current = onSave;
    }, [onSave]);

    useEffect(() => {

        if (!enabled || !data?.id) {
            setStatus("idle");
            return;
        }

        if (!data.title?.trim()) {
            return;
        }

        let active = true;

        setStatus("pending");

        const timer = setTimeout(async () => {

            setStatus("saving");

            try {

                await saveRef.current(data);

                if (active) {
                    setStatus("saved");
                }

            } catch (error) {

                if (active) {
                    setStatus("error");
                }

                console.error(error);
            }

        }, delay);

        return () => {

            active = false;

            clearTimeout(timer);
        };

    }, [data, enabled, delay]);

    return status;
}