import { Redirect, Route } from 'react-router-dom';
import { IonPage, IonRouterOutlet } from '@ionic/react';
import React, { useState, useEffect } from 'react';
import Post from './Profile';
import Profile from './Profile';
import Edit from './Edit';

export default function PostRoutes() {

    useEffect(() => {
        console.log("foi")
    }, []);

    return (
        <IonPage>
            <Route exact path="/profile">
                <Profile />
            </Route>
            <Route exact path="/profile/edit">
                <Edit />
            </Route>
            <Route exact path="/profile/show/:user">
                <Edit />
            </Route>
        </IonPage>
    );
}