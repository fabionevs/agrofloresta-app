import classnames from 'classnames';
const Paginate = (props: any) => {

    const handlePaginate = (val :any) => {
        var queryString = val.url.split('?')[1].split('=')[1];
        props.onPaginate(queryString);
    }



    return (
        <>
            <ul className="pagination mb-0 mt-5">
                {props.links.length > 0 && props.links.map((val: any, i: any) =>
                    <li key={i} className={classnames({
                        'page-item': true,
                        'active': val.active,
                        'disabled': (val.url == null)
                    })}><button className={classnames({
                        'btn effect-click border border-solid color-text': true,
                        'is-primary': val.active,
                    })} onClick={(e) => handlePaginate(val)} dangerouslySetInnerHTML={{ __html: val.label }}></button></li>
                )}
            </ul>
        </>
    )
}

export default Paginate;