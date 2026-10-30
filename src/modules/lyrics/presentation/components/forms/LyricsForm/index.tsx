import type { FormInstance } from "antd";
import { Form, Input, Select } from "antd";
import type { FC } from "react";
import { useMemo } from "react";
import type { ICreateLyricsCredentials } from "@/modules/lyrics/presentation/model/ICreateLyricsCredentials";
import { LyricsContentValidator } from "@/modules/lyrics/presentation/utils/validators/lyrics.content.validator";
import type { IVideoSummaryEntity } from "@/modules/videos/domain/entities/IVideoSummaryEntity";
import type { Failure } from "@/shared/domain/failures/failure";
import type { IPaginatedResult } from "@/shared/domain/types/pagination";
import { useAppSelector } from "@/shared/presentation/store/store";
import ErrorAlert from "@/shared/presentation/ui/ErrorAlert";
import LanguageSelect from "@/shared/presentation/ui/LanguageSelect";
import RichTextEditor from "@/shared/presentation/ui/RichTextEditor";
import { SelectOptionDetail } from "@/shared/presentation/ui/SelectOptions";

const { Item } = Form;

const SLUG_CHANGE_NOTE =
    "Changer le titre change aussi l'adresse publique. L'ancienne adresse continuera de fonctionner et redirigera vers la nouvelle.";

/**
 * Props for the LyricsForm component.
 *
 * @interface ILyricsFormProps
 * @property {FormInstance<ICreateLyricsCredentials>} form - Ant Design form instance for field control
 * @property {Failure | null | undefined} error - Backend error to display in the alert
 * @property {(values: ICreateLyricsCredentials) => void} onSubmit - Callback when the form is submitted
 * @property {boolean} [isEditing] - Whether the form edits existing lyrics rather than creating them
 */
interface ILyricsFormProps {
    error: Failure | null | undefined;
    form: FormInstance<ICreateLyricsCredentials>;
    onSubmit: (values: ICreateLyricsCredentials) => void;
    isEditing?: boolean;
}

/**
 * Form for creating and editing lyrics.
 *
 * @component
 *
 * @description
 * Renders song title, artist name, lyrics rich text editor, language
 * picker, and optional video selector. Validation rules enforce
 * maximum lengths matching backend constraints.
 */
const LyricsForm: FC<ILyricsFormProps> = ({ form, error, onSubmit, isEditing = false }) => {
    const songTitle = Form.useWatch("songTitle", form);
    const isRetitled = isEditing && form.isFieldTouched("songTitle") && Boolean(songTitle);

    const { data: videos } = useAppSelector(({ videos: { getVideos } }) => getVideos);

    const videoOptions = useMemo(
        () =>
            ((videos as IPaginatedResult<IVideoSummaryEntity>)?.items ?? []).map((v) => ({
                value: v.id,
                label: v.title,
                secondary: v.categoryName
            })),
        [videos]
    );

    return (
        <Form
            form={form}
            size="large"
            layout="vertical"
            name="lyrics_form"
            onFinish={onSubmit}
            validateTrigger={["onSubmit", "onBlur"]}
        >
            <ErrorAlert error={error} showIcon closable banner={false} />

            <Item
                name="songTitle"
                label="Titre de la chanson"
                rules={LyricsContentValidator.songTitle("Titre de la chanson")}
                extra={isRetitled ? SLUG_CHANGE_NOTE : undefined}
            >
                <Input maxLength={200} placeholder="Titre de la chanson" />
            </Item>

            <Item
                name="artistName"
                label="Nom de l'artiste"
                rules={LyricsContentValidator.artistName("Nom de l'artiste")}
            >
                <Input maxLength={100} placeholder="Nom de l'artiste" />
            </Item>

            <Item
                label="Paroles"
                name="lyricsText"
                rules={LyricsContentValidator.lyricsText("Paroles")}
            >
                <RichTextEditor mode="simple" minHeight={200} placeholder="Texte des paroles" />
            </Item>

            <Item name="language" label="Langue" rules={LyricsContentValidator.language("Langue")}>
                <LanguageSelect />
            </Item>

            <Item name="videoId" label="Vidéo associée">
                <Select
                    showSearch
                    allowClear
                    options={videoOptions}
                    placeholder="Rechercher une vidéo"
                    optionRender={SelectOptionDetail}
                />
            </Item>
        </Form>
    );
};

export default LyricsForm;
