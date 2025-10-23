import { Redirect, Route } from 'react-router-dom';
import { IonPage, IonRouterOutlet } from '@ionic/react';
import React, { useState, useEffect } from 'react';
import Post from './Post';
import Create from './Create';
import Edit from './Edit';

export default function PostRoutes() {

    useEffect(() => {
        console.log("foi")
    }, []);

    return (
        <IonPage>
            <Route exact path="/post/show/:id">
                <Post />
            </Route>
            <Route exact path="/post/create">
                <Create />
            </Route>
            <Route exact path="/post/edit/:id">
                <Edit />
            </Route>
        </IonPage>
    );
}